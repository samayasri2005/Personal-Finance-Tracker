import { useState } from "react";
import {
  Users,
  TrendingDown,
  AlertCircle,
  Settings,
  Calendar,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  useMoneyCircleTransactions,
  MoneyCircleTransaction,
} from "@/hooks/useMoneyCircleTransactions";
import { useMoneyCircleBalance } from "@/hooks/useMoneyCircleBalance";
import SetMoneyCircleBalanceDialog from "./SetMoneyCircleBalanceDialog";
import { User } from "@supabase/supabase-js";
import { MoneySource } from "@/types/financial";
import { format } from "date-fns";

interface MoneyCircleStatusSectionProps {
  user: User | null;
  moneySources: MoneySource[];
  onNavigateToMoneyCircle: () => void;
}

const MoneyCircleStatusSection = ({
  user,
  moneySources,
  onNavigateToMoneyCircle,
}: MoneyCircleStatusSectionProps) => {
  const [isBalanceDialogOpen, setIsBalanceDialogOpen] = useState(false);

  const { transactions, loading, markAsSettled } =
    useMoneyCircleTransactions(user);

  const { initialBalance, selectedSourceId, updateInitialBalance } =
    useMoneyCircleBalance(user);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate totals
  const totalLent = transactions
    .filter((t) => t.transaction_type === "lent" && t.status === "active")
    .reduce((sum, t) => sum + t.amount, 0);

  const currentBalance = initialBalance - totalLent;

  // Get due today transactions
  const today = new Date().toISOString().split("T")[0];
  const dueTodayTransactions = transactions.filter(
    (t) =>
      t.status === "active" &&
      t.transaction_type === "lent" &&
      t.due_date === today,
  );

  // Get overdue transactions
  const overdueTransactions = transactions.filter(
    (t) =>
      t.status === "active" &&
      t.transaction_type === "lent" &&
      t.due_date &&
      t.due_date < today,
  );

  const handleSetBalance = (amount: number, sourceId?: string) => {
    updateInitialBalance(amount, sourceId || "");
  };

  const handleMarkAsSettled = async (transactionId: string) => {
    try {
      await markAsSettled(transactionId);
    } catch (error) {
      console.error("Failed to mark as settled:", error);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Money Circle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Money Circle
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsBalanceDialogOpen(true)}
            >
              <Settings className="w-4 h-4 mr-1" />
              Balance
            </Button>
            <Button
              size="sm"
              onClick={onNavigateToMoneyCircle}
              className="bg-blue-600 hover:bg-blue-700"
            >
              View All
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Balance Overview */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">Current Balance</p>
            <p
              className={`text-xl font-bold ${currentBalance >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {formatCurrency(currentBalance)}
            </p>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <p className="text-sm text-orange-600 font-medium">Money Lent</p>
            <p className="text-xl font-bold text-orange-600">
              {formatCurrency(totalLent)}
            </p>
          </div>
        </div>

        {/* Due Today Alert */}
        {dueTodayTransactions.length > 0 && (
          <Alert className="border-orange-200 bg-orange-50">
            <Calendar className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-orange-800">
                {dueTodayTransactions.length} payment(s) due today
              </span>
              <Badge
                variant="secondary"
                className="bg-orange-100 text-orange-800"
              >
                {formatCurrency(
                  dueTodayTransactions.reduce((sum, t) => sum + t.amount, 0),
                )}
              </Badge>
            </AlertDescription>
          </Alert>
        )}

        {/* Overdue Alert */}
        {overdueTransactions.length > 0 && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-red-800">
                {overdueTransactions.length} overdue payment(s)
              </span>
              <Badge variant="destructive" className="bg-red-100 text-red-800">
                {formatCurrency(
                  overdueTransactions.reduce((sum, t) => sum + t.amount, 0),
                )}
              </Badge>
            </AlertDescription>
          </Alert>
        )}

        {/* Recent Due Transactions */}
        {(dueTodayTransactions.length > 0 ||
          overdueTransactions.length > 0) && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">
              Action Required
            </h4>
            {[...overdueTransactions, ...dueTodayTransactions]
              .slice(0, 3)
              .map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {transaction.person_name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {formatCurrency(transaction.amount)} • Due{" "}
                      {transaction.due_date
                        ? format(new Date(transaction.due_date), "MMM dd")
                        : "No date"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleMarkAsSettled(transaction.id)}
                    className="text-xs"
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Settle
                  </Button>
                </div>
              ))}
          </div>
        )}

        {/* Summary when no urgent items */}
        {dueTodayTransactions.length === 0 &&
          overdueTransactions.length === 0 &&
          transactions.length > 0 && (
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600">✓ No payments due today</p>
              <p className="text-xs text-green-500 mt-1">
                {transactions.filter((t) => t.status === "active").length}{" "}
                active transactions
              </p>
            </div>
          )}

        {/* Empty state */}
        {transactions.length === 0 && (
          <div className="text-center p-6 text-gray-500">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No money circle transactions yet</p>
            <Button
              size="sm"
              onClick={onNavigateToMoneyCircle}
              className="mt-2"
            >
              Add First Transaction
            </Button>
          </div>
        )}
      </CardContent>

      {/* Set Balance Dialog */}
      <SetMoneyCircleBalanceDialog
        open={isBalanceDialogOpen}
        onOpenChange={setIsBalanceDialogOpen}
        onSetBalance={handleSetBalance}
        currentBalance={initialBalance}
        moneySources={moneySources}
        selectedSourceId={selectedSourceId}
      />
    </Card>
  );
};

export default MoneyCircleStatusSection;
