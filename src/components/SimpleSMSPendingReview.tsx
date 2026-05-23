import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MessageSquare, Clock, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SimpleSMSPendingReviewProps {
  user: User | null;
}

const SimpleSMSPendingReview = ({ user }: SimpleSMSPendingReviewProps) => {
  const [loading, setLoading] = useState(true);
  const [smsTransactions, setSmsTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchSMSTransactions();
    }
  }, [user]);

  const fetchSMSTransactions = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Check if we have SMS-related external transactions
      const { data, error } = await supabase
        .from("external_transactions")
        .select("*")
        .eq("user_id", user.id)
        .eq("reviewed", false)
        .ilike("source", "%SMS%")
        .order("created_at", { ascending: false });

      if (error) {
        const errorMessage = error?.message || "Unknown error";
        console.error("Error fetching SMS transactions:", {
          message: errorMessage,
          code: error?.code || "NO_CODE",
          fullError: error,
        });

        // Don't show error toast for table not found - it's expected
        if (error.code !== "42P01") {
          toast.error(`Failed to fetch SMS transactions: ${errorMessage}`);
        }
        return;
      }

      setSmsTransactions(data || []);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error fetching SMS transactions:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      });
      // Don't show toast for expected errors
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Clock className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            SMS Transactions
          </h2>
          <p className="text-gray-600">Review SMS-based transactions</p>
        </div>
        <Badge variant="secondary" className="ml-auto">
          {smsTransactions.length} found
        </Badge>
      </div>

      {smsTransactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              No SMS Transactions
            </h3>
            <p className="text-gray-500 text-center mb-4">
              No SMS transactions are currently pending review.
            </p>
            <Alert className="w-full max-w-md">
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                <strong>Note:</strong> SMS transactions will appear here after
                you:
                <br />• Run the database migration
                <br />• Configure your Android app
                <br />• Send SMS data from your phone
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {smsTransactions.map((transaction) => (
            <Card key={transaction.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{transaction.description}</p>
                    <p className="text-sm text-gray-500">
                      ₹{transaction.amount} • {transaction.type} •{" "}
                      {transaction.source}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(transaction.created_at).toLocaleString()}
                    </p>
                  </div>
                  <Badge
                    variant={transaction.processed ? "default" : "secondary"}
                  >
                    {transaction.processed ? "Processed" : "Pending"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SimpleSMSPendingReview;
