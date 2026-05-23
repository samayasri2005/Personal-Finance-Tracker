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

// Enhanced SMS parsing function with better accuracy
function parseSMSMessage(message: string): ParsedTransaction | null {
  const cleanMessage = message.toLowerCase().trim();

  // Enhanced transaction patterns with higher accuracy
  const patterns = [
    // Specific debit patterns - amount followed by "debited" (highest priority)
    {
      regex: /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)\s+debited/,
      type: "debit" as const,
      confidence: 0.98,
    },
    // General debit patterns
    {
      regex:
        /(?:debited|spent|paid|withdrawn|purchase|bought).*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/,
      type: "debit" as const,
      confidence: 0.9,
    },
    {
      regex:
        /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?).+?(?:debited|spent|paid|withdrawn|purchase|bought)/,
      type: "debit" as const,
      confidence: 0.85,
    },
    // Specific credit patterns - amount followed by "credited" (highest priority)
    {
      regex: /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)\s+credited/,
      type: "credit" as const,
      confidence: 0.98,
    },
    // General credit patterns
    {
      regex:
        /(?:credited|received|deposit|refund|salary).*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/,
      type: "credit" as const,
      confidence: 0.9,
    },
    {
      regex:
        /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?).+?(?:credited|received|deposit|refund|salary)/,
      type: "credit" as const,
      confidence: 0.85,
    },
    // UPI patterns (lower priority to avoid conflicts)
    {
      regex:
        /upi.*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?).+?(?:debited|paid)/,
      type: "debit" as const,
      confidence: 0.8,
    },
    {
      regex:
        /upi.*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?).+?(?:credited|received)/,
      type: "credit" as const,
      confidence: 0.8,
    },
    // Generic amount patterns (lowest confidence, last resort)
    {
      regex: /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/,
      type: "debit" as const, // Default to debit
      confidence: 0.5,
    },
  ];

  // Enhanced category detection
  const categoryMappings = {
    "Food & Dining": [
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
      "subway",
      "starbucks",
      "dunkin",
      "dining",
    ],
    Transportation: [
      "uber",
      "ola",
      "taxi",
      "metro",
      "bus",
      "petrol",
      "fuel",
      "gas",
      "transport",
      "rapido",
      "auto",
      "cab",
      "railway",
      "irctc",
    ],
    Shopping: [
      "amazon",
      "flipkart",
      "myntra",
      "ajio",
      "shop",
      "mall",
      "store",
      "market",
      "purchase",
      "buy",
      "shopping",
      "retail",
      "ecommerce",
    ],
    Entertainment: [
      "movie",
      "cinema",
      "netflix",
      "spotify",
      "youtube",
      "game",
      "entertainment",
      "theater",
      "concert",
      "show",
      "subscription",
    ],
    Utilities: [
      "electricity",
      "water",
      "gas",
      "internet",
      "mobile",
      "phone",
      "utility",
      "bill",
      "recharge",
      "broadband",
      "wifi",
      "postpaid",
    ],
    Healthcare: [
      "hospital",
      "doctor",
      "medicine",
      "pharmacy",
      "medical",
      "health",
      "clinic",
      "apollo",
      "fortis",
      "max",
      "treatment",
    ],
    Education: [
      "school",
      "college",
      "university",
      "course",
      "book",
      "education",
      "tuition",
      "fees",
      "learning",
      "training",
    ],
    Banking: [
      "atm",
      "bank",
      "transfer",
      "withdrawal",
      "deposit",
      "fee",
      "charge",
      "emi",
      "loan",
      "interest",
      "overdraft",
    ],
  };

  // Enhanced source detection
  const sourceMappings = {
    "HDFC Bank": ["hdfc", "hdfcbank"],
    "State Bank of India": ["sbi", "state bank", "sbipay"],
    "ICICI Bank": ["icici", "icicibank"],
    "Axis Bank": ["axis", "axisbank"],
    "Kotak Bank": ["kotak", "kotakbank"],
    "IndusInd Bank": ["indusind"],
    "Yes Bank": ["yes bank", "yesbank"],
    Paytm: ["paytm", "paytmbank"],
    "Google Pay": ["gpay", "google pay", "googlepay"],
    PhonePe: ["phonepe", "phone pe"],
    PayU: ["payu"],
    Razorpay: ["razorpay"],
    NEFT: ["neft"],
    RTGS: ["rtgs"],
    IMPS: ["imps"],
    UPI: ["upi", "@"],
  };

  // Try to parse amount and type
  for (const pattern of patterns) {
    const match = cleanMessage.match(pattern.regex);
    if (match) {
      const amountStr = match[1].replace(/,/g, "");
      const amount = parseFloat(amountStr);

      if (isNaN(amount) || amount <= 0) continue;

      // Detect category with weighted scoring
      let bestCategory = "";
      let maxCategoryScore = 0;
      for (const [cat, keywords] of Object.entries(categoryMappings)) {
        const score = keywords.filter((keyword) =>
          cleanMessage.includes(keyword),
        ).length;
        if (score > maxCategoryScore) {
          maxCategoryScore = score;
          bestCategory = cat;
        }
      }

      // Detect source
      let detectedSource = "";
      for (const [src, keywords] of Object.entries(sourceMappings)) {
        if (keywords.some((keyword) => cleanMessage.includes(keyword))) {
          detectedSource = src;
          break;
        }
      }

      // Generate smart description by cleaning the SMS
      let description = message
        .replace(/\s+/g, " ") // Normalize spaces
        .replace(/A\/c|account/gi, "Account") // Standardize account
        .replace(/rs\.?|inr/gi, "₹") // Standardize currency
        .substring(0, 120); // Limit length

      if (description.length < message.length) {
        description += "...";
      }

      // Boost confidence based on detection accuracy
      let finalConfidence = pattern.confidence;
      if (maxCategoryScore > 0) finalConfidence += 0.1;
      if (detectedSource) finalConfidence += 0.1;
      if (
        cleanMessage.includes("upi") ||
        cleanMessage.includes("imps") ||
        cleanMessage.includes("neft")
      ) {
        finalConfidence += 0.05;
      }

      return {
        amount,
        type: pattern.type,
        description: description.trim(),
        category: bestCategory || undefined,
        source: detectedSource || undefined,
        confidence: Math.min(finalConfidence, 1.0), // Cap at 1.0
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

    // Get user preferences including default SMS source
    const { data: userPrefs, error: prefsError } = await supabaseClient
      .from("user_preferences")
      .select(
        "sms_enabled, sms_auto_process, sms_require_review, default_sms_source_id",
      )
      .eq("user_id", user_id)
      .maybeSingle();

    // Default preferences if none exist
    const smsEnabled = userPrefs?.sms_enabled || false;
    const autoProcess = userPrefs?.sms_auto_process || false;
    const requireReview = userPrefs?.sms_require_review !== false; // Default to true
    const defaultSourceId = userPrefs?.default_sms_source_id;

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

    // Find category ID based on parsed category
    let categoryId = null;
    if (parsedTransaction.category) {
      const { data: category } = await supabaseClient
        .from("expense_categories")
        .select("id")
        .ilike("name", `%${parsedTransaction.category}%`)
        .limit(1)
        .maybeSingle();

      categoryId = category?.id;
    }

    // Create external transaction (using existing table)
    const { data: externalTransaction, error: externalError } =
      await supabaseClient
        .from("external_transactions")
        .insert({
          user_id,
          description: parsedTransaction.description,
          amount: parsedTransaction.amount,
          type: parsedTransaction.type,
          source: `SMS (${parsedTransaction.source || "Unknown"})`,
          category_id: categoryId,
          sms_log_id: smsLog.id,
          confidence_score: parsedTransaction.confidence,
          parsed_category: parsedTransaction.category,
          parsed_source: parsedTransaction.source,
          processed: false,
          reviewed: requireReview ? false : true,
        })
        .select()
        .single();

    if (externalError) {
      console.error("Error creating external transaction:", externalError);
      return new Response(
        JSON.stringify({ error: "Failed to create transaction" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // If auto-processing is enabled and review is not required, create expense
    if (autoProcess && !requireReview) {
      try {
        const { data: expenseData, error: expenseError } =
          await supabaseClient.rpc("create_expense_from_external_transaction", {
            external_transaction_id: externalTransaction.id,
            user_source_id: defaultSourceId,
          });

        if (expenseError) {
          console.error("Error auto-creating expense:", expenseError);
          // Don't fail the request, just log the error
        }

        return new Response(
          JSON.stringify({
            success: true,
            message: "SMS processed and expense auto-created",
            sms_log_id: smsLog.id,
            external_transaction_id: externalTransaction.id,
            expense_id: expenseData,
            parsed_data: parsedTransaction,
            auto_processed: true,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      } catch (autoProcessError) {
        console.error("Auto-processing failed:", autoProcessError);
        // Continue with manual review
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: requireReview
          ? "SMS processed and queued for review"
          : "SMS processed successfully",
        sms_log_id: smsLog.id,
        external_transaction_id: externalTransaction.id,
        parsed_data: parsedTransaction,
        requires_review: requireReview,
        auto_processed: false,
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
