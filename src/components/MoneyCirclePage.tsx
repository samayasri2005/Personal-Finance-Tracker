import { useState } from "react";
import {
  Plus,
  TrendingDown,
  Users,
  Calendar,
  Clock,
  Wallet,
  Settings,
  Edit2,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AddMoneyCircleDialog from "./AddMoneyCircleDialog";
import EditMoneyCircleDialog from "./EditMoneyCircleDialog";
import SetMoneyCircleBalanceDialog from "./SetMoneyCircleBalanceDialog";
import { User } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { MoneySource } from "@/types/financial";
import {
  useMoneyCircleTransactions,
  MoneyCircleTransaction,
} from "@/hooks/useMoneyCircleTransactions";
import { useMoneyCircleBalance } from "@/hooks/useMoneyCircleBalance";

interface MoneyCirclePageProps {
  user: User | null;
  moneySources: MoneySource[];
}

const MoneyCirclePage = ({ user, moneySources }: MoneyCirclePageProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isBalanceDialogOpen, setIsBalanceDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedTransaction, setSelectedTransaction] =
    useState<MoneyCircleTransaction | null>(null);
  const { toast } = useToast();

  const {
    transactions,
    loading,
    addTransaction,
    markAsSettled,
    updateTransaction,
    deleteTransaction,
  } = useMoneyCircleTransactions(user);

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

  // Filter transactions
  const getFilteredTransactions = () => {
    return transactions.filter((transaction) => {
      if (activeTab === "all") return true;
      if (activeTab === "active") return transaction.status === "active";
      if (activeTab === "settled") return transaction.status === "settled";
      return true;
    });
  };

  const filteredTransactions = getFilteredTransactions();

  const handleAddTransaction = async (
    transactionData: Omit<
      MoneyCircleTransaction,
      "id" | "user_id" | "created_at" | "updated_at"
    >,
  ) => {
    try {
      console.log(
        "MoneyCirclePage: Adding transaction with data:",
        JSON.stringify(transactionData, null, 2),
      );
      await addTransaction(transactionData);
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Money Circle entry added successfully!",
      });
    } catch (error: any) {
      console.error(
        "Failed to add transaction:",
        JSON.stringify(error, null, 2),
      );
      toast({
        title: "Error",
        description: `Failed to add transaction: ${error?.message || "Unknown error"}`,
        variant: "destructive",
      });
    }
  };

  const handleMarkAsSettled = async (transactionId: string) => {
    try {
      await markAsSettled(transactionId);
      toast({
        title: "Success",
        description: "Transaction marked as settled!",
      });
    } catch (error) {
      console.error("Failed to mark as settled:", error);
      toast({
        title: "Error",
        description: "Failed to mark as settled.",
        variant: "destructive",
      });
    }
  };

  const handleSetBalance = (amount: number, sourceId?: string) => {
    updateInitialBalance(amount, sourceId || "");
  };

  const handleEditTransaction = (transaction: MoneyCircleTransaction) => {
    setSelectedTransaction(transaction);
    setIsEditDialogOpen(true);
  };

  const handleUpdateTransaction = async (
    id: string,
    updates: Partial<MoneyCircleTransaction>,
  ) => {
    try {
      await updateTransaction(id, updates);
      setIsEditDialogOpen(false);
      setSelectedTransaction(null);
      toast({
        title: "Success",
        description: "Transaction updated successfully!",
      });
    } catch (error) {
      console.error("Failed to update transaction:", error);
      toast({
        title: "Error",
        description: "Failed to update transaction.",
        variant: "destructive",
      });
    }
  };

  const getDueBadge = (transaction: MoneyCircleTransaction) => {
    if (!transaction.due_date || transaction.status !== "active") return null;

    const today = new Date();
    const dueDate = new Date(transaction.due_date);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return (
        <Badge variant="destructive" className="ml-2">
          Overdue ({Math.abs(diffDays)} days)
        </Badge>
      );
    } else if (diffDays === 0) {
      return (
        <Badge
          variant="secondary"
          className="ml-2 bg-orange-100 text-orange-800"
        >
          Due Today
        </Badge>
      );
    } else if (diffDays <= 3) {
      return (
        <Badge
          variant="outline"
          className="ml-2 border-yellow-400 text-yellow-600"
        >
          Due in {diffDays} days
        </Badge>
      );
    }
    return null;
  };

  // Get due soon transactions for alerts
  const dueSoonTransactions = transactions.filter((t) => {
    if (t.status !== "active" || t.transaction_type !== "lent" || !t.due_date)
      return false;
    const today = new Date();
    const dueDate = new Date(t.due_date);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3; // Due within 3 days or overdue
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Money Circle...</p>
        </div>
      </div>
    );
  }

  const pendingTransactions = filteredTransactions.filter(
    (t) => t.status === "pending",
  );
  const settledTransactions = filteredTransactions.filter(
    (t) => t.status === "settled",
  );

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Money Circle
          </h1>
          <p className="text-gray-600 mt-1">
            Track your money lending and borrowing
          </p>
        </div>
        <Button
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      {/* Due Soon Alert */}
      {dueSoonTransactions.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <Calendar className="h-4 w-4" />
          <AlertDescription className="text-orange-800">
            You have {dueSoonTransactions.length} payment(s) due soon or overdue
            that need attention.
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-700 flex items-center">
              <TrendingDown className="w-4 h-4 mr-2" />
              Money Lent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalLent)}
            </div>
            <p className="text-xs text-red-500 mt-1">Outstanding amount</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center">
              <Wallet className="w-4 h-4 mr-2" />
              Available Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${currentBalance >= 0 ? "text-blue-600" : "text-red-600"}`}
            >
              {formatCurrency(currentBalance)}
            </div>
            <p className="text-xs text-blue-500 mt-1">Available to lend</p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Transactions
            </span>
            <span className="text-sm font-normal text-gray-500">
              {filteredTransactions.length} total
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all" className="text-xs">
                All
              </TabsTrigger>
              <TabsTrigger value="active" className="text-xs">
                Active
              </TabsTrigger>
              <TabsTrigger value="settled" className="text-xs">
                Settled
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No transactions found</p>
                  <p className="text-sm">
                    Add your first money circle transaction
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Person</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-medium">
                            {transaction.person_name}
                          </TableCell>
                          <TableCell className="font-semibold">
                            {formatCurrency(transaction.amount)}
                          </TableCell>
                          <TableCell>
                            {transaction.transaction_date
                              ? format(
                                  new Date(transaction.transaction_date),
                                  "MMM dd, yyyy",
                                )
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              {transaction.due_date
                                ? format(
                                    new Date(transaction.due_date),
                                    "MMM dd, yyyy",
                                  )
                                : "-"}
                              {getDueBadge(transaction)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                transaction.status === "active"
                                  ? "secondary"
                                  : "default"
                              }
                              className={
                                transaction.status === "active"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-gray-100 text-gray-800"
                              }
                            >
                              {transaction.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={() =>
                                  handleEditTransaction(transaction)
                                }
                                size="sm"
                                variant="outline"
                                className="h-8 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              {transaction.status === "active" && (
                                <Button
                                  onClick={() =>
                                    handleMarkAsSettled(transaction.id)
                                  }
                                  size="sm"
                                  variant="outline"
                                  className="h-8 px-2 text-xs bg-green-50 hover:bg-green-100 border-green-200 text-green-700"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Settle
                                </Button>
                              )}
                              <Button
                                onClick={() =>
                                  deleteTransaction(transaction.id)
                                }
                                size="sm"
                                variant="outline"
                                className="h-8 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Add Transaction Dialog */}
      <AddMoneyCircleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddTransaction={handleAddTransaction}
      />

      {/* Edit Transaction Dialog */}
      <EditMoneyCircleDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        transaction={selectedTransaction}
        onUpdateTransaction={handleUpdateTransaction}
      />

      {/* Set Balance Dialog */}
      <SetMoneyCircleBalanceDialog
        open={isBalanceDialogOpen}
        onOpenChange={setIsBalanceDialogOpen}
        onSetBalance={handleSetBalance}
        currentBalance={initialBalance}
        moneySources={moneySources}
        selectedSourceId={selectedSourceId}
      />
    </div>
  );
};

export default MoneyCirclePage;
