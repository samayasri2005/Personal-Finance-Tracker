import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Calculator,
  TrendingDown,
  DollarSign,
  Download,
  Clock,
  Plus,
  Edit3,
} from "lucide-react";
import { Loan, LoanTransaction, MoneySource } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";
import AddLoanTransactionDialog from "./AddLoanTransactionDialog";
import EditLoanDialog from "./EditLoanDialog";
import { generateLoanPDF } from "@/utils/optimizedPdfGenerator";

interface LoanDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loan: Loan | null;
  loanTransactions: LoanTransaction[];
  formatCurrency: (amount: number) => string;
  moneySources?: MoneySource[];
  onAddTransaction?: (
    transaction: Omit<LoanTransaction, "id" | "createdAt">,
  ) => Promise<void>;
  onUpdateLoan?: (id: string, updates: Partial<Loan>) => Promise<void>;
}

const LoanDetailsDialog = ({
  open,
  onOpenChange,
  loan,
  loanTransactions,
  formatCurrency,
  moneySources = [],
  onAddTransaction,
  onUpdateLoan,
}: LoanDetailsDialogProps) => {
  const isMobile = useIsMobile();
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showEditLoan, setShowEditLoan] = useState(false);

  if (!loan) return null;

  const transactions = loanTransactions.filter((t) => t.loanId === loan.id);
  // Calculate total amount paid from all transactions
  const totalAmountPaid = transactions.reduce((sum, t) => sum + t.amount, 0);

  // Debug logging to help track the issue
  console.log("Loan Debug Info:", {
    loanName: loan.name,
    transactionsCount: transactions.length,
    transactionAmounts: transactions.map((t) => ({
      amount: t.amount,
      type: t.type,
      date: t.transactionDate,
    })),
    totalAmountPaid,
    originalPrincipal: loan.principalAmount,
    emiAmount: loan.emiAmount,
    tenureMonths: loan.tenureMonths,
  });

  // Calculate total payable amount (principal + interest)
  const calculateTotalPayable = () => {
    if (loan.emiType === "no_cost") {
      return loan.principalAmount; // No interest for no-cost EMI
    }
    return loan.emiAmount * loan.tenureMonths;
  };

  const totalPayable = loan.totalPayableAmount || calculateTotalPayable();
  const totalInterest = totalPayable - loan.principalAmount;

  // Calculate remaining amount to be paid
  const remainingAmount = Math.max(0, totalPayable - totalAmountPaid);

  // Calculate progress based on total amount paid vs total payable
  const progressPercentage =
    totalPayable > 0 ? (totalAmountPaid / totalPayable) * 100 : 0;

  const emisPaid = transactions.filter((t) => t.type === "emi").length;
  const remainingEmis = Math.max(0, loan.tenureMonths - emisPaid);

  const prepayments = transactions.filter(
    (t) => t.type === "prepayment" || t.type === "partial_prepayment",
  );
  const totalPrepayments = prepayments.reduce((sum, t) => sum + t.amount, 0);

  const exportToPDF = () => {
    const reportData = {
      loanName: loan.name,
      principalAmount: loan.principalAmount,
      totalPayable,
      totalInterest,
      totalAmountPaid,
      remainingAmount,
      emiAmount: loan.emiAmount,
      interestRate: loan.interestRate,
      tenureMonths: loan.tenureMonths,
      startDate: loan.startDate,
      emiDate: loan.emiDate,
      status: loan.status,
      progressPercentage,
      emisPaid,
      remainingEmis,
      transactions,
      totalPrepayments,
    };

    generateLoanPDF(reportData);
  };

  const exportDetailedData = () => {
    const csvContent = [
      ["Comprehensive Loan Report"],
      ["Generated on", new Date().toLocaleDateString()],
      [""],
      ["Loan Information"],
      ["Loan Name", loan.name],
      ["Principal Amount", loan.principalAmount],
      ["Interest Rate (% p.a.)", loan.interestRate],
      ["Original EMI", loan.emiAmount],
      ["Loan Tenure (months)", loan.tenureMonths],
      ["EMI Date", loan.emiDate],
      ["Start Date", loan.startDate],
      ["Status", loan.status],
      [""],
      ["Financial Summary"],
      ["Total Payable Amount", totalPayable],
      ["Total Interest Amount", totalInterest],
      ["Total Amount Paid", totalAmountPaid],
      ["Amount Remaining", remainingAmount],
      ["EMIs Completed", emisPaid],
      ["EMIs Remaining", remainingEmis],
      ["Total Prepayments", totalPrepayments],
      ["Payment Progress (%)", progressPercentage.toFixed(2)],
      [""],
      ["Detailed Payment History"],
      [
        "Date",
        "Type",
        "Amount",
        "Principal Component",
        "Interest Component",
        "Remaining Balance",
        "Recalculated EMI",
        "Updated Tenure",
        "Notes",
      ],
      ...transactions
        .sort(
          (a, b) =>
            new Date(a.transactionDate).getTime() -
            new Date(b.transactionDate).getTime(),
        )
        .map((t) => [
          t.transactionDate,
          t.type.toUpperCase(),
          t.amount,
          t.principalPaid,
          t.interestPaid,
          t.remainingBalance || "",
          t.recalculatedEmi || "",
          t.updatedTenure || "",
          t.note || "",
        ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${loan.name.replace(/\s+/g, "_")}_detailed_report.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`${isMobile ? "max-w-[95vw] max-h-[85vh] mx-2" : "max-w-4xl max-h-[80vh]"} overflow-y-auto`}
      >
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5" />
              {loan.name} - Comprehensive View
            </DialogTitle>
            <div
              className={`flex gap-1 sm:gap-2 ${isMobile ? "flex-col" : "flex-wrap"}`}
            >
              {onAddTransaction && (
                <Button
                  size={isMobile ? "xs" : "sm"}
                  onClick={() => setShowAddPayment(true)}
                  className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm ${isMobile ? "w-full justify-center" : ""}`}
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                  {isMobile ? "Add Payment" : "Add Payment"}
                </Button>
              )}
              {onUpdateLoan && (
                <Button
                  size={isMobile ? "xs" : "sm"}
                  variant="outline"
                  onClick={() => setShowEditLoan(true)}
                  className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm ${isMobile ? "w-full justify-center" : ""}`}
                >
                  <Edit3 className="w-3 h-3 sm:w-4 sm:h-4" />
                  {isMobile ? "Edit Loan" : "Edit Loan"}
                </Button>
              )}
              <Button
                size={isMobile ? "xs" : "sm"}
                variant="outline"
                onClick={exportToPDF}
                className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm bg-red-50 hover:bg-red-100 text-red-700 ${isMobile ? "w-full justify-center" : ""}`}
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                {isMobile ? "PDF Report" : "PDF Report"}
              </Button>
              <Button
                size={isMobile ? "xs" : "sm"}
                variant="outline"
                onClick={exportDetailedData}
                className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm ${isMobile ? "w-full justify-center" : ""}`}
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                {isMobile ? "CSV Export" : "CSV Export"}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Loan Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Loan Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Mobile-responsive loan overview */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="text-center p-2 sm:p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-blue-700 font-medium">
                    Principal Amount
                  </p>
                  <p className="text-sm sm:text-lg font-bold text-blue-600">
                    {formatCurrency(loan.principalAmount)}
                  </p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-green-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-green-700 font-medium">
                    Current EMI
                  </p>
                  <p className="text-sm sm:text-lg font-bold text-green-600">
                    {formatCurrency(loan.emiAmount)}
                  </p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-orange-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-orange-700 font-medium">
                    Interest Rate
                  </p>
                  <p className="text-sm sm:text-lg font-bold text-orange-600">
                    {loan.interestRate}% p.a.
                  </p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-purple-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-purple-700 font-medium">
                    Tenure
                  </p>
                  <p className="text-sm sm:text-lg font-bold text-purple-600">
                    {loan.tenureMonths} months
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                  <span className="font-medium">Payment Progress</span>
                  <span className="text-lg font-bold text-blue-600">
                    {progressPercentage.toFixed(1)}%
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-4 sm:h-3" />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>₹{totalAmountPaid.toLocaleString()} paid</span>
                  <span>₹{remainingAmount.toLocaleString()} remaining</span>
                </div>
              </div>

              {/* Mobile-responsive financial summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t">
                <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm sm:text-base text-blue-700 font-medium mb-2">
                    Total To Be Paid
                  </p>
                  <p className="text-lg sm:text-2xl font-bold text-blue-600 mb-1">
                    {formatCurrency(totalPayable)}
                  </p>
                  <div className="text-xs text-blue-600">
                    <p>Principal: {formatCurrency(loan.principalAmount)}</p>
                    <p>Interest: {formatCurrency(totalInterest)}</p>
                  </div>
                </div>

                <div className="text-center p-3 sm:p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm sm:text-base text-green-700 font-medium mb-2">
                    Total Paid
                  </p>
                  <p className="text-lg sm:text-2xl font-bold text-green-600 mb-1">
                    {formatCurrency(totalAmountPaid)}
                  </p>
                  <div className="text-xs text-green-600">
                    <p>
                      Across {transactions.length} payment
                      {transactions.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                <div className="text-center p-3 sm:p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-sm sm:text-base text-red-700 font-medium mb-2">
                    Remaining
                  </p>
                  <p className="text-lg sm:text-2xl font-bold text-red-600 mb-1">
                    {formatCurrency(remainingAmount)}
                  </p>
                  <div className="text-xs text-red-600">
                    <p>
                      {Math.ceil(remainingAmount / loan.emiAmount)} EMI
                      {Math.ceil(remainingAmount / loan.emiAmount) !== 1
                        ? "s"
                        : ""}{" "}
                      left
                    </p>
                  </div>
                </div>
              </div>

              {totalPrepayments > 0 && (
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-700 font-medium">
                    Prepayments Made
                  </p>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(totalPrepayments)}
                  </p>
                  <p className="text-xs text-green-600">
                    {prepayments.length} prepayment(s) recorded
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* EMI Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                EMI Schedule & Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
                <div className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">
                    Start Date
                  </p>
                  <p className="text-sm sm:text-base font-semibold">
                    {new Date(loan.startDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">
                    EMI Date
                  </p>
                  <p className="text-sm sm:text-base font-semibold">
                    {loan.emiDate} of month
                  </p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-green-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-green-700 font-medium">
                    EMIs Completed
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-green-600">
                    {emisPaid} / {loan.tenureMonths}
                  </p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-orange-50 rounded-lg">
                  <p className="text-xs sm:text-sm text-orange-700 font-medium">
                    EMIs Remaining
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-orange-600">
                    {remainingEmis}
                  </p>
                </div>
              </div>

              {loan.lastPaymentDate && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Last Payment</p>
                  <p className="font-semibold">
                    {new Date(loan.lastPaymentDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingDown className="w-4 h-4" />
                Payment History ({transactions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No payments recorded yet</p>
                  <p className="text-sm text-gray-500">
                    Start making EMI payments to see them here
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {transactions
                    .sort(
                      (a, b) =>
                        new Date(b.transactionDate).getTime() -
                        new Date(a.transactionDate).getTime(),
                    )
                    .map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge
                              variant={
                                transaction.type === "emi"
                                  ? "default"
                                  : transaction.type === "prepayment"
                                    ? "destructive"
                                    : "secondary"
                              }
                            >
                              {transaction.type.toUpperCase().replace("_", " ")}
                            </Badge>
                            <span className="font-medium text-lg">
                              {formatCurrency(transaction.amount)}
                            </span>
                            {transaction.recalculatedEmi && (
                              <Badge
                                variant="outline"
                                className="text-blue-600"
                              >
                                RECALCULATED
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            {new Date(
                              transaction.transactionDate,
                            ).toLocaleDateString()}
                          </p>
                          {transaction.note && (
                            <p className="text-xs text-gray-500 italic mb-2">
                              "{transaction.note}"
                            </p>
                          )}
                          <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                            <div>
                              Principal:{" "}
                              {formatCurrency(transaction.principalPaid)}
                            </div>
                            <div>
                              Interest:{" "}
                              {formatCurrency(transaction.interestPaid)}
                            </div>
                            {transaction.remainingBalance !== undefined && (
                              <div>
                                Remaining:{" "}
                                {formatCurrency(transaction.remainingBalance)}
                              </div>
                            )}
                            {transaction.recalculatedEmi && (
                              <div className="text-blue-600 font-medium">
                                New EMI:{" "}
                                {formatCurrency(transaction.recalculatedEmi)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Calculation Method Info */}
          <Card>
            <CardContent className="pt-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">
                  Reducing Balance Method
                </h4>
                <p className="text-sm text-blue-700">
                  This loan uses the reducing balance method where interest is
                  calculated on the outstanding principal balance. This means
                  you pay less interest over time as the principal reduces with
                  each EMI payment.
                </p>
                <p className="text-xs text-blue-600 mt-2">
                  Formula: EMI = [P × R × (1+R)^N] / [(1+R)^N – 1]
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>

      {/* Add Payment Dialog */}
      {loan && onAddTransaction && (
        <AddLoanTransactionDialog
          open={showAddPayment}
          onOpenChange={setShowAddPayment}
          loan={loan}
          onAddTransaction={onAddTransaction}
        />
      )}

      {/* Edit Loan Dialog */}
      {loan && onUpdateLoan && (
        <EditLoanDialog
          open={showEditLoan}
          onOpenChange={setShowEditLoan}
          loan={loan}
          moneySources={moneySources}
          onUpdateLoan={onUpdateLoan}
        />
      )}
    </Dialog>
  );
};

export default LoanDetailsDialog;
