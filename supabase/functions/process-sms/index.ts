import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SMSData {
  user_id: string;
  message_text: string;
  received_at: string;
  source?: string;
}

interface ParsedTransaction {
  amount: number;
  type: "credit" | "debit";
  description: string;
  category?: string;
  source?: string;
  confidence: number;
}

// SMS parsing function
function parseSMSMessage(message: string): ParsedTransaction | null {
  const cleanMessage = message.toLowerCase().trim();

  // Common transaction patterns
  const patterns = [
    // Debit patterns
    {
      regex:
        /(?:debited|spent|paid|withdrawn|purchase|bought|debit).*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/,
      type: "debit" as const,
      confidence: 0.9,
    },
    {
      regex:
        /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?).+?(?:debited|spent|paid|withdrawn|purchase|bought|debit)/,
      type: "debit" as const,
      confidence: 0.8,
    },
    // Credit patterns
    {
      regex:
        /(?:credited|received|deposit|refund|salary|credit).*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/,
      type: "credit" as const,
      confidence: 0.9,
    },
    {
      regex:
        /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?).+?(?:credited|received|deposit|refund|salary|credit)/,
      type: "credit" as const,
      confidence: 0.8,
    },
    // Generic amount patterns
    {
      regex: /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/,
      type: "debit" as const, // Default to debit
      confidence: 0.5,
    },
  ];

  // Category keywords
  const categoryMappings = {
    food: [
      "restaurant",
      "zomato",
      "swiggy",
      "food",
      "cafe",
      "pizza",
      "burger",
      "dominos",
      "kfc",
      "mcdonalds",
    ],
    transport: [
      "uber",
      "ola",
      "taxi",
      "metro",
      "bus",
      "petrol",
      "fuel",
      "gas",
      "transport",
    ],
    shopping: [
      "amazon",
      "flipkart",
      "myntra",
      "ajio",
      "shop",
      "mall",
      "store",
      "market",
    ],
    entertainment: [
      "movie",
      "cinema",
      "netflix",
      "spotify",
      "youtube",
      "game",
      "entertainment",
    ],
    utilities: [
      "electricity",
      "water",
      "gas",
      "internet",
      "mobile",
      "phone",
      "utility",
      "bill",
    ],
    medical: [
      "hospital",
      "doctor",
      "medicine",
      "pharmacy",
      "medical",
      "health",
    ],
    education: [
      "school",
      "college",
      "university",
      "course",
      "book",
      "education",
      "tuition",
    ],
    banking: [
      "atm",
      "bank",
      "transfer",
      "withdrawal",
      "deposit",
      "fee",
      "charge",
    ],
  };

  // Source patterns
  const sourceMappings = {
    hdfc: ["hdfc"],
    sbi: ["sbi", "state bank"],
    icici: ["icici"],
    axis: ["axis"],
    paytm: ["paytm"],
    gpay: ["gpay", "google pay"],
    phonepe: ["phonepe"],
    upi: ["upi", "@"],
  };

  // Try to parse amount and type
  for (const pattern of patterns) {
    const match = cleanMessage.match(pattern.regex);
    if (match) {
      const amountStr = match[1].replace(/,/g, "");
      const amount = parseFloat(amountStr);

      if (isNaN(amount) || amount <= 0) continue;

      // Detect category
      let category = "";
      let maxCategoryScore = 0;
      for (const [cat, keywords] of Object.entries(categoryMappings)) {
        const score = keywords.filter((keyword) =>
          cleanMessage.includes(keyword),
        ).length;
        if (score > maxCategoryScore) {
          maxCategoryScore = score;
          category = cat;
        }
      }

      // Detect source
      let source = "";
      for (const [src, keywords] of Object.entries(sourceMappings)) {
        if (keywords.some((keyword) => cleanMessage.includes(keyword))) {
          source = src;
          break;
        }
      }

      // Generate description
      let description = message.substring(0, 100);
      if (description.length < message.length) {
        description += "...";
      }

      return {
        amount,
        type: pattern.type,
        description: description.trim(),
        category: category || undefined,
        source: source || undefined,
        confidence: pattern.confidence + (maxCategoryScore > 0 ? 0.1 : 0),
      };
    }
  }

  return null;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const {
      user_id,
      message_text,
      received_at,
      source = "SMS",
    }: SMSData = await req.json();

    // Validate required fields
    if (!user_id || !message_text || !received_at) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: user_id, message_text, received_at",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Parse the SMS message
    const parsedTransaction = parseSMSMessage(message_text);
    let parsingError = null;

    if (!parsedTransaction) {
      parsingError = "Could not extract transaction information from SMS";
    }

    // Store SMS log
    const { data: smsLog, error: smsLogError } = await supabaseClient
      .from("sms_logs")
      .insert({
        user_id,
        message_text,
        received_at,
        source,
        processed: parsedTransaction !== null,
        parsing_error: parsingError,
        parsed_data: parsedTransaction,
      })
      .select()
      .single();

    if (smsLogError) {
      console.error("Error creating SMS log:", smsLogError);
      return new Response(
        JSON.stringify({ error: "Failed to store SMS log" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // If parsing failed, return early
    if (!parsedTransaction) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "SMS logged but could not parse transaction data",
          sms_log_id: smsLog.id,
          parsing_error: parsingError,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Get user preferences
    const { data: userPrefs, error: prefsError } = await supabaseClient
      .from("user_preferences")
      .select("sms_auto_process, sms_require_review, sms_enabled")
      .eq("user_id", user_id)
      .single();

    // Default preferences if none exist
    const autoProcess = userPrefs?.sms_auto_process || false;
    const requireReview = userPrefs?.sms_require_review !== false; // Default to true
    const smsEnabled = userPrefs?.sms_enabled || false;

    if (!smsEnabled) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "SMS processing is disabled for this user",
          sms_log_id: smsLog.id,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Store parsed transaction
    const smsTransactionData = {
      user_id,
      sms_log_id: smsLog.id,
      amount: parsedTransaction.amount,
      transaction_type: parsedTransaction.type,
      description: parsedTransaction.description,
      parsed_category: parsedTransaction.category,
      parsed_source: parsedTransaction.source,
      confidence_score: parsedTransaction.confidence,
      status: autoProcess && !requireReview ? "auto_added" : "pending",
    };

    const { data: smsTransaction, error: smsTransactionError } =
      await supabaseClient
        .from("sms_transactions")
        .insert(smsTransactionData)
        .select()
        .single();

    if (smsTransactionError) {
      console.error("Error creating SMS transaction:", smsTransactionError);
      return new Response(
        JSON.stringify({ error: "Failed to store parsed transaction" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // If auto-processing is enabled and review is not required, add to expenses
    if (autoProcess && !requireReview) {
      // Get default category if parsed category not found
      let categoryId = null;
      if (parsedTransaction.category) {
        const { data: category } = await supabaseClient
          .from("expense_categories")
          .select("id")
          .ilike("name", `%${parsedTransaction.category}%`)
          .limit(1)
          .single();

        categoryId = category?.id;
      }

      // If no category found, get a default one
      if (!categoryId) {
        const { data: defaultCategory } = await supabaseClient
          .from("expense_categories")
          .select("id")
          .limit(1)
          .single();

        categoryId = defaultCategory?.id;
      }

      // Create expense
      const { data: expense, error: expenseError } = await supabaseClient
        .from("expenses")
        .insert({
          user_id,
          amount: parsedTransaction.amount,
          description: `${parsedTransaction.description} (Auto-added via SMS)`,
          type: parsedTransaction.type,
          category_id: categoryId,
          tags: ["sms-auto-added"],
          is_recurring: false,
          date: received_at,
        })
        .select()
        .single();

      if (!expenseError) {
        // Update SMS transaction with expense ID
        await supabaseClient
          .from("sms_transactions")
          .update({ expense_id: expense.id })
          .eq("id", smsTransaction.id);

        // Update user balance
        const adjustment =
          parsedTransaction.type === "credit"
            ? parsedTransaction.amount
            : -parsedTransaction.amount;

        const { data: currentBalance } = await supabaseClient
          .from("user_balance")
          .select("current_balance")
          .eq("user_id", user_id)
          .single();

        if (currentBalance) {
          const newBalance =
            parseFloat(currentBalance.current_balance) + adjustment;
          await supabaseClient
            .from("user_balance")
            .update({
              current_balance: newBalance,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", user_id);
        } else {
          await supabaseClient.from("user_balance").insert({
            user_id,
            current_balance: adjustment,
            initial_balance: 0,
          });
        }

        return new Response(
          JSON.stringify({
            success: true,
            message: "SMS processed and transaction auto-added",
            sms_log_id: smsLog.id,
            sms_transaction_id: smsTransaction.id,
            expense_id: expense.id,
            parsed_data: parsedTransaction,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: requireReview
          ? "SMS processed and queued for review"
          : "SMS processed successfully",
        sms_log_id: smsLog.id,
        sms_transaction_id: smsTransaction.id,
        parsed_data: parsedTransaction,
        requires_review: requireReview,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
