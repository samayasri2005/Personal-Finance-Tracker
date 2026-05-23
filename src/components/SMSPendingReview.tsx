import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  MessageSquare,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Eye,
  TrendingDown,
  TrendingUp,
  Smartphone,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";

interface SMSPendingReviewProps {
  user: User | null;
}

interface SMSTransaction {
  id: string;
  amount: number;
  transaction_type: "credit" | "debit";
  description: string;
  parsed_category: string | null;
  parsed_source: string | null;
  confidence_score: number;
  status: "pending" | "approved" | "rejected" | "auto_added";
  created_at: string;
  sms_log_id: string;
  sms_logs: {
    message_text: string;
    received_at: string;
    source: string;
  };
}

interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

const SMSPendingReview = ({ user }: SMSPendingReviewProps) => {
  const [transactions, setTransactions] = useState<SMSTransaction[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] =
    useState<SMSTransaction | null>(null);
  const [reviewData, setReviewData] = useState({
    categoryId: "",
    rejectionReason: "",
  });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchPendingTransactions();
      fetchCategories();
    }
  }, [user]);

  // Show helpful message if SMS tables don't exist
  if (!loading && transactions.length === 0) {
    // This could indicate the tables don't exist yet
  }

  const fetchPendingTransactions = async () => {
    if (!user) return;

    try {
      // Try sms_transactions first, fallback to external_transactions
      let data = null;
      let error = null;

      // First try the dedicated sms_transactions table
      const smsResult = await supabase
        .from("sms_transactions")
        .select(
          `
          *,
          sms_logs (
            message_text,
            received_at,
            source
          )
        `,
        )
        .eq("user_id", user.id)
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (smsResult.error && smsResult.error.code === "42P01") {
        // Table doesn't exist, try external_transactions with SMS data
        console.log(
          "sms_transactions table not found, using external_transactions",
        );
        const externalResult = await supabase
          .from("external_transactions")
          .select("*")
          .eq("user_id", user.id)
          .eq("reviewed", false)
          .not("sms_log_id", "is", null)
          .order("created_at", { ascending: false });

        data = externalResult.data;
        error = externalResult.error;
      } else {
        data = smsResult.data;
        error = smsResult.error;
      }

      if (error) {
        const errorMessage = error?.message || "Unknown error";
        console.error("Error fetching pending transactions:", {
          message: errorMessage,
          code: error?.code || "NO_CODE",
          details: error?.details || "No details",
          hint: error?.hint || "No hint",
          fullError: error,
        });
        toast.error(`Failed to fetch pending transactions: ${errorMessage}`);
        return;
      }

      setTransactions(data || []);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error fetching transactions:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error(`Unexpected error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("expense_categories")
        .select("id, name, color, icon")
        .order("name");

      if (error) {
        const errorMessage = error?.message || "Unknown error";
        console.error("Error fetching categories:", {
          message: errorMessage,
          code: error?.code || "NO_CODE",
          fullError: error,
        });
        toast.error(`Failed to fetch categories: ${errorMessage}`);
        return;
      }

      setCategories(data || []);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error fetching categories:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error(`Unexpected error fetching categories: ${errorMessage}`);
    }
  };

  const approveTransaction = async (transaction: SMSTransaction) => {
    if (!user) return;

    setProcessing(true);
    try {
      // Create expense
      const { data: expense, error: expenseError } = await supabase
        .from("expenses")
        .insert({
          user_id: user.id,
          amount: transaction.amount,
          description: `${transaction.description} (Auto-added via SMS)`,
          type: transaction.transaction_type,
          category_id: reviewData.categoryId || categories[0]?.id,
          tags: ["sms-approved"],
          is_recurring: false,
          date: transaction.sms_logs.received_at,
        })
        .select()
        .single();

      if (expenseError) {
        const errorMessage = expenseError?.message || "Unknown error";
        console.error("Error creating expense:", {
          message: errorMessage,
          code: expenseError?.code || "NO_CODE",
          fullError: expenseError,
        });
        toast.error(`Failed to create expense: ${errorMessage}`);
        return;
      }

      // Update SMS transaction status
      const { error: updateError } = await supabase
        .from("sms_transactions")
        .update({
          status: "approved",
          expense_id: expense.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", transaction.id);

      if (updateError) {
        const errorMessage = updateError?.message || "Unknown error";
        console.error("Error updating SMS transaction:", {
          message: errorMessage,
          code: updateError?.code || "NO_CODE",
          fullError: updateError,
        });
        toast.error(`Failed to update transaction status: ${errorMessage}`);
        return;
      }

      // Update user balance
      const adjustment =
        transaction.transaction_type === "credit"
          ? transaction.amount
          : -transaction.amount;

      const { data: currentBalance } = await supabase
        .from("user_balance")
        .select("current_balance")
        .eq("user_id", user.id)
        .single();

      if (currentBalance) {
        const newBalance =
          parseFloat(currentBalance.current_balance) + adjustment;
        await supabase
          .from("user_balance")
          .update({
            current_balance: newBalance,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);
      } else {
        await supabase.from("user_balance").insert({
          user_id: user.id,
          current_balance: adjustment,
          initial_balance: 0,
        });
      }

      toast.success("Transaction approved and added to expenses");
      setSelectedTransaction(null);
      setReviewData({ categoryId: "", rejectionReason: "" });
      fetchPendingTransactions(); // Refresh list
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error approving transaction:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error(`Failed to approve transaction: ${errorMessage}`);
    } finally {
      setProcessing(false);
    }
  };

  const rejectTransaction = async (transaction: SMSTransaction) => {
    if (!reviewData.rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }

    setProcessing(true);
    try {
      const { error } = await supabase
        .from("sms_transactions")
        .update({
          status: "rejected",
          rejection_reason: reviewData.rejectionReason,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", transaction.id);

      if (error) {
        const errorMessage = error?.message || "Unknown error";
        console.error("Error rejecting transaction:", {
          message: errorMessage,
          code: error?.code || "NO_CODE",
          fullError: error,
        });
        toast.error(`Failed to reject transaction: ${errorMessage}`);
        return;
      }

      toast.success("Transaction rejected");
      setSelectedTransaction(null);
      setReviewData({ categoryId: "", rejectionReason: "" });
      fetchPendingTransactions(); // Refresh list
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error rejecting transaction:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error(`Failed to reject transaction: ${errorMessage}`);
    } finally {
      setProcessing(false);
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return "text-green-600 bg-green-100";
    if (score >= 0.6) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  // If there's an error loading, show helpful message
  if (!loading && transactions.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <Clock className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Pending SMS Transactions
            </h2>
            <p className="text-gray-600">
              Review and approve SMS transactions before adding to expenses
            </p>
          </div>
          <Badge variant="secondary" className="ml-auto">
            0 pending
          </Badge>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              No Pending Transactions
            </h3>
            <p className="text-gray-500 text-center mb-4">
              No SMS transactions are currently pending review.
            </p>
            <Alert className="w-full max-w-md">
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                <strong>Note:</strong> If you're expecting transactions, make
                sure you've run the SMS database migration and your Android app
                is properly configured.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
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
            Pending SMS Transactions
          </h2>
          <p className="text-gray-600">
            Review and approve SMS transactions before adding to expenses
          </p>
        </div>
        <Badge variant="secondary" className="ml-auto">
          {transactions.length} pending
        </Badge>
      </div>

      {transactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              No Pending Transactions
            </h3>
            <p className="text-gray-500 text-center">
              All SMS transactions have been reviewed or no SMS messages have
              been received yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {transactions.map((transaction) => (
            <Card
              key={transaction.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    {/* Transaction Info */}
                    <div className="flex items-center gap-3">
                      {transaction.transaction_type === "credit" ? (
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-lg">
                            ₹{transaction.amount.toLocaleString()}
                          </span>
                          <Badge
                            variant={
                              transaction.transaction_type === "credit"
                                ? "default"
                                : "destructive"
                            }
                          >
                            {transaction.transaction_type}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-xs ${getConfidenceColor(transaction.confidence_score)}`}
                          >
                            {Math.round(transaction.confidence_score * 100)}%
                            confidence
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">
                          {transaction.description}
                        </p>
                      </div>
                    </div>

                    {/* Parsed Details */}
                    <div className="flex items-center gap-4 text-sm">
                      {transaction.parsed_category && (
                        <div className="flex items-center gap-1">
                          <span className="text-gray-500">Category:</span>
                          <Badge variant="outline">
                            {transaction.parsed_category}
                          </Badge>
                        </div>
                      )}
                      {transaction.parsed_source && (
                        <div className="flex items-center gap-1">
                          <span className="text-gray-500">Source:</span>
                          <Badge variant="outline">
                            {transaction.parsed_source}
                          </Badge>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Smartphone className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-500 text-xs">
                          {format(
                            new Date(transaction.sms_logs.received_at),
                            "MMM dd, HH:mm",
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Original SMS Preview */}
                    {selectedTransaction?.id === transaction.id && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <Label className="text-sm font-medium text-gray-700">
                          Original SMS:
                        </Label>
                        <p className="text-sm text-gray-600 mt-1 font-mono">
                          {transaction.sms_logs.message_text}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedTransaction(
                          selectedTransaction?.id === transaction.id
                            ? null
                            : transaction,
                        )
                      }
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Review Panel */}
                {selectedTransaction?.id === transaction.id && (
                  <div className="mt-4 border-t pt-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Category Selection */}
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select
                          value={reviewData.categoryId}
                          onValueChange={(value) =>
                            setReviewData((prev) => ({
                              ...prev,
                              categoryId: value,
                            }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Rejection Reason */}
                      <div>
                        <Label htmlFor="rejection-reason">
                          Rejection Reason (optional)
                        </Label>
                        <Textarea
                          id="rejection-reason"
                          placeholder="Why are you rejecting this transaction?"
                          value={reviewData.rejectionReason}
                          onChange={(e) =>
                            setReviewData((prev) => ({
                              ...prev,
                              rejectionReason: e.target.value,
                            }))
                          }
                          rows={2}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="destructive"
                        onClick={() => rejectTransaction(transaction)}
                        disabled={processing}
                        className="flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                      <Button
                        onClick={() => approveTransaction(transaction)}
                        disabled={processing}
                        className="flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {processing ? "Processing..." : "Approve & Add"}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SMSPendingReview;
