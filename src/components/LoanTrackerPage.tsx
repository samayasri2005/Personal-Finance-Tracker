import { useState } from "react";
import { Plus, Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AddLoanDialog from "./AddLoanDialog";
import LoanDetailsDialog from "./LoanDetailsDialog";
import LoanCard from "./LoanCard";
import { Loan, LoanTransaction, MoneySource } from "@/types/financial";

interface LoanTrackerPageProps {
  loans: Loan[];
  loanTransactions: LoanTransaction[];
  moneySources: MoneySource[];
  onAddLoan: (
    loan: Omit<Loan, "id" | "createdAt" | "updatedAt" | "userId">,
  ) => Promise<void>;
  onAddLoanTransaction: (
    transaction: Omit<LoanTransaction, "id" | "createdAt">,
  ) => Promise<void>;
  onUpdateLoan: (id: string, loan: Partial<Loan>) => Promise<void>;
  onDeleteLoan: (id: string) => Promise<void>;
  onProcessLumpSum?: (
    loanId: string,
    amount: number,
    recalculationType: "reduce_tenure" | "reduce_emi",
  ) => Promise<void>;
}

const LoanTrackerPage = ({
  loans,
  loanTransactions,
  moneySources,
  onAddLoan,
  onAddLoanTransaction,
  onUpdateLoan,
  onDeleteLoan,
  onProcessLumpSum,
}: LoanTrackerPageProps) => {
  const [isAddLoanOpen, setIsAddLoanOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate total amount paid from all loan transactions
  const getTotalAmountPaid = (loanId: string) => {
    return loanTransactions
      .filter((t) => t.loanId === loanId)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  // Calculate total payable for a loan (principal + interest)
  const getTotalPayable = (loan: Loan) => {
    if (loan.emiType === "no_cost") {
      return loan.principalAmount; // No interest for no-cost EMI
    }
    return loan.totalPayableAmount || loan.emiAmount * loan.tenureMonths;
  };

  // Total payable amount across all loans (what needs to be paid in total)
  const totalPayableAmount = loans.reduce(
    (sum, loan) => sum + getTotalPayable(loan),
    0,
  );

  // Total principal amount (original loan amounts)
  const totalPrincipal = loans.reduce(
    (sum, loan) => sum + loan.principalAmount,
    0,
  );

  // Total remaining balance (total payable - total paid)
  const totalRemainingBalance = loans.reduce((sum, loan) => {
    const totalPayable = getTotalPayable(loan);
    const totalPaid = getTotalAmountPaid(loan.id);
    return sum + Math.max(0, totalPayable - totalPaid);
  }, 0);
  const totalMonthlyEmi = loans
    .filter((loan) => loan.status === "active")
    .reduce((sum, loan) => sum + loan.emiAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Loan Tracker</h2>
          <p className="text-gray-600">Manage your loans and EMIs</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => setIsAddLoanOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Loan
          </Button>
        </div>
      </div>

      {/* Summary Cards - Mobile Responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-blue-700 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              Total Principal
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-lg sm:text-2xl font-bold text-blue-600">
              {formatCurrency(totalPayableAmount)}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Principal: {formatCurrency(totalPrincipal)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-red-700 flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              Remaining Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-lg sm:text-2xl font-bold text-red-600">
              {formatCurrency(totalRemainingBalance)}
            </p>
            <p className="text-xs text-red-600 mt-1">
              {totalPayableAmount > 0
                ? ((totalRemainingBalance / totalPayableAmount) * 100).toFixed(
                    1,
                  )
                : 0}
              % remaining
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium text-purple-700 flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              Monthly EMI
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-lg sm:text-2xl font-bold text-purple-600">
              {formatCurrency(totalMonthlyEmi)}
            </p>
            <p className="text-xs text-purple-600 mt-1">
              {loans.filter((l) => l.status === "active").length} active loan
              {loans.filter((l) => l.status === "active").length !== 1
                ? "s"
                : ""}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Loans Display */}
      {loans.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-600 mb-4">No loans added yet</p>
            <Button
              onClick={() => setIsAddLoanOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Loan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              : "space-y-4"
          }
        >
          {loans.map((loan) => (
            <LoanCard
              key={loan.id}
              loan={loan}
              loanTransactions={loanTransactions}
              onEdit={setSelectedLoan}
              onDelete={onDeleteLoan}
              onViewDetails={setSelectedLoan}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <AddLoanDialog
        open={isAddLoanOpen}
        onOpenChange={setIsAddLoanOpen}
        onAddLoan={onAddLoan}
        moneySources={moneySources}
      />

      {selectedLoan && (
        <LoanDetailsDialog
          open={true}
          onOpenChange={() => setSelectedLoan(null)}
          loan={selectedLoan}
          loanTransactions={loanTransactions.filter(
            (t) => t.loanId === selectedLoan.id,
          )}
          formatCurrency={formatCurrency}
          moneySources={moneySources}
          onAddTransaction={onAddLoanTransaction}
          onUpdateLoan={onUpdateLoan}
        />
      )}
    </div>
  );
};

export default LoanTrackerPage;
