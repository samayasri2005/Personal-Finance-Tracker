import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Bug,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Send,
  Eye,
  EyeOff,
  Zap,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";

interface SMSDebugPanelProps {
  user: User | null;
}

interface ParsedTransaction {
  amount: number;
  type: "credit" | "debit";
  description: string;
  category?: string;
  source?: string;
  confidence: number;
}

// Client-side SMS parsing function for testing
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
      "supermarket",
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

interface SMSLog {
  id: string;
  message_text: string;
  received_at: string;
  source: string;
  processed: boolean;
  parsing_error: string | null;
  parsed_data: any;
  created_at: string;
}

const SMSDebugPanel = ({ user }: SMSDebugPanelProps) => {
  const [logs, setLogs] = useState<SMSLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [testMessage, setTestMessage] = useState("");
  const [testLoading, setTestLoading] = useState(false);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "processed" | "errors">("all");

  useEffect(() => {
    if (user) {
      fetchSMSLogs();
    }
  }, [user, filter]);

  const fetchSMSLogs = async () => {
    if (!user) return;

    setLoading(true);
    try {
      let query = supabase
        .from("sms_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (filter === "processed") {
        query = query.eq("processed", true);
      } else if (filter === "errors") {
        query = query.not("parsing_error", "is", null);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching SMS logs:", {
          message: error.message,
          code: error.code,
          details: error.details,
        });
        return;
      }

      setLogs(data || []);
    } catch (error) {
      console.error("Unexpected error fetching SMS logs:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  const testSMSParsing = async () => {
    if (!testMessage.trim()) {
      toast.error("Please enter a test message");
      return;
    }

    setTestLoading(true);
    try {
      // Try the improved endpoint first, fallback to original if needed
      const endpoints = [
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-sms-improved`,
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-sms`,
      ];

      let lastError = null;
      let success = false;

      for (const endpoint of endpoints) {
        try {
          console.log(`Trying endpoint: ${endpoint}`);

          const response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              user_id: user?.id,
              message_text: testMessage,
              received_at: new Date().toISOString(),
              source: "TEST",
            }),
          });

          console.log(`Response status: ${response.status}`);
          const result = await response.json();
          console.log("Response result:", result);

          if (response.ok) {
            toast.success(
              `Test message processed successfully via ${endpoint.includes("improved") ? "improved" : "original"} parser`,
            );
            setTestMessage("");
            fetchSMSLogs(); // Refresh logs
            success = true;
            break;
          } else {
            lastError =
              result.error || `HTTP ${response.status}: ${response.statusText}`;
            console.error(`Endpoint ${endpoint} failed:`, lastError);
          }
        } catch (endpointError) {
          lastError =
            endpointError instanceof Error
              ? endpointError.message
              : String(endpointError);
          console.error(`Endpoint ${endpoint} error:`, endpointError);
        }
      }

      if (!success) {
        console.error("All endpoints failed. Last error:", lastError);
        toast.error(
          "⚠️ Edge Functions not deployed yet. Use 'Test Parsing Only' button for immediate results!",
        );

        // Show helpful guidance
        setTimeout(() => {
          toast.info(
            "💡 The 'Test Parsing Only' button works offline and shows parsing results instantly!",
          );
        }, 2000);
      }
    } catch (error) {
      console.error("Error testing SMS parsing:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error(
        `Failed to test SMS parsing: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setTestLoading(false);
    }
  };

  const testClientSideParsing = () => {
    if (!testMessage.trim()) {
      toast.error("Please enter a test message");
      return;
    }

    try {
      const result = parseSMSMessage(testMessage);

      if (result) {
        console.log("Parsed result:", result);
        toast.success(
          `✅ Parsing successful! Amount: ₹${result.amount}, Type: ${result.type}, Confidence: ${Math.round(result.confidence * 100)}% (Test only - not saved)`,
        );

        // Show detailed results
        const details = [
          `Amount: ₹${result.amount}`,
          `Type: ${result.type}`,
          `Confidence: ${Math.round(result.confidence * 100)}%`,
          result.category ? `Category: ${result.category}` : null,
          result.source ? `Source: ${result.source}` : null,
          "",
          "NOTE: This is a parsing test only.",
          "No transaction was created or saved.",
          'Use Android app or "Test Full API" to actually create transactions.',
        ]
          .filter(Boolean)
          .join("\n");

        console.log("Detailed parsing result:", details);
      } else {
        toast.error(
          "❌ Failed to parse SMS message - no transaction data found",
        );
      }
    } catch (error) {
      console.error("Client-side parsing error:", error);
      toast.error(
        `❌ Parsing error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  const formatJsonData = (data: any) => {
    if (!data) return "N/A";
    return JSON.stringify(data, null, 2);
  };

  const getStatusBadge = (log: SMSLog) => {
    if (log.parsing_error) {
      return <Badge variant="destructive">Error</Badge>;
    }
    if (log.processed) {
      return <Badge variant="default">Processed</Badge>;
    }
    return <Badge variant="secondary">Failed</Badge>;
  };

  const filteredLogsCount = {
    all: logs.length,
    processed: logs.filter((log) => log.processed).length,
    errors: logs.filter((log) => log.parsing_error).length,
  };

  if (loading && logs.length === 0) {
    return (
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Bug className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            SMS Debug Panel
          </h2>
          <p className="text-gray-600">Monitor SMS parsing and debug issues</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchSMSLogs}
          disabled={loading}
          className="ml-auto flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            SMS Logs
          </TabsTrigger>
          <TabsTrigger value="test" className="flex items-center gap-2">
            <Send className="w-4 h-4" />
            Test Parser
          </TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-4">
          {/* Filter Tabs */}
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All ({filteredLogsCount.all})
            </Button>
            <Button
              variant={filter === "processed" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("processed")}
            >
              Processed ({filteredLogsCount.processed})
            </Button>
            <Button
              variant={filter === "errors" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("errors")}
            >
              Errors ({filteredLogsCount.errors})
            </Button>
          </div>

          {/* Logs List */}
          {logs.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                  No SMS Logs
                </h3>
                <p className="text-gray-500 text-center">
                  No SMS messages have been received yet. Use the test parser to
                  simulate SMS processing.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <Card
                  key={log.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          {getStatusBadge(log)}
                          <Badge variant="outline" className="text-xs">
                            {log.source}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {format(
                              new Date(log.received_at),
                              "MMM dd, yyyy HH:mm:ss",
                            )}
                          </span>
                        </div>

                        <div className="text-sm text-gray-700 font-mono bg-gray-50 p-2 rounded">
                          {log.message_text}
                        </div>

                        {log.parsing_error && (
                          <Alert className="border-red-200 bg-red-50">
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                            <AlertDescription className="text-red-700">
                              <strong>Parsing Error:</strong>{" "}
                              {log.parsing_error}
                            </AlertDescription>
                          </Alert>
                        )}

                        {expandedLog === log.id && (
                          <div className="mt-3 space-y-3">
                            {log.parsed_data && (
                              <div>
                                <Label className="text-sm font-medium">
                                  Parsed Data:
                                </Label>
                                <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
                                  {formatJsonData(log.parsed_data)}
                                </pre>
                              </div>
                            )}
                            <div className="text-xs text-gray-500">
                              <p>
                                <strong>Log ID:</strong> {log.id}
                              </p>
                              <p>
                                <strong>Created:</strong>{" "}
                                {format(
                                  new Date(log.created_at),
                                  "MMM dd, yyyy HH:mm:ss",
                                )}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setExpandedLog(expandedLog === log.id ? null : log.id)
                        }
                      >
                        {expandedLog === log.id ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="test" className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <MessageSquare className="w-4 h-4 text-blue-600" />
            <AlertDescription>
              <strong>Quick Test:</strong> Use the "Test Parsing Only" button
              below for immediate parsing results without requiring any server
              setup!
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Test SMS Parser
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="test-message">Test SMS Message</Label>
                <Textarea
                  id="test-message"
                  placeholder="Enter a bank SMS message to test parsing..."
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  rows={4}
                  className="font-mono"
                />
              </div>

              <Alert>
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>
                  <strong>Note:</strong> The "Test Full API" button requires
                  deployed Edge Functions and will create actual log entries.
                  Use "Test Parsing Only" for immediate parsing feedback without
                  API calls.
                </AlertDescription>
              </Alert>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={testClientSideParsing}
                  disabled={!testMessage.trim()}
                  className="flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Test Parsing Only
                </Button>
                <Button
                  onClick={testSMSParsing}
                  disabled={testLoading || !testMessage.trim()}
                  className="flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {testLoading ? "Processing..." : "Test Full API"}
                </Button>
              </div>

              {/* Sample Messages */}
              <div className="mt-6">
                <Label className="text-sm font-medium">Sample Messages:</Label>
                <div className="space-y-2 mt-2">
                  {[
                    "Your account XXXX1234 has been debited with Rs.1,500.00 on 15-Jan-24 for ZOMATO FOOD ORDER. Available balance: Rs.25,300.00",
                    "CREDIT: Rs.50,000.00 credited to your account XXXX5678 on 15-Jan-24. Salary from COMPANY LTD. Available balance: Rs.75,300.00",
                    "UPI transaction: Rs.250.00 debited from HDFC Bank A/c XXXX9876 for UBER TRIP on 15-Jan-24 via GooglePay",
                  ].map((sample, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setTestMessage(sample)}
                      className="text-left justify-start h-auto p-2 text-xs"
                    >
                      {sample}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SMSDebugPanel;
