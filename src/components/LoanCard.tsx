import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, Calculator, Edit, Trash2, Eye } from "lucide-react";
import { Loan, LoanTransaction } from "@/types/financial";

interface LoanCardProps {
  loan: Loan;
  loanTransactions?: LoanTransaction[];
  onEdit: (loan: Loan) => void;
  onDelete: (id: string) => void;
  onViewDetails: (loan: Loan) => void;
}

const LoanCard = ({
  loan,
  loanTransactions = [],
  onEdit,
  onDelete,
  onViewDetails,
}: LoanCardProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate total payable and actual amounts from transactions
  const loanSpecificTransactions = loanTransactions.filter(
    (t) => t.loanId === loan.id,
  );
  const totalAmountPaid = loanSpecificTransactions.reduce(
    (sum, t) => sum + t.amount,
    0,
  );

  const totalPayable =
    loan.totalPayableAmount ||
    (loan.emiType === "no_cost"
      ? loan.principalAmount
      : loan.emiAmount * loan.tenureMonths);

  const remainingBalance = Math.max(0, totalPayable - totalAmountPaid);
  const progressPercentage =
    totalPayable > 0 ? (totalAmountPaid / totalPayable) * 100 : 0;

  const nextEmiDate = new Date();
  nextEmiDate.setDate(loan.emiDate);
  if (nextEmiDate <= new Date()) {
    nextEmiDate.setMonth(nextEmiDate.getMonth() + 1);
  }

  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-gray-800 line-clamp-1">
              {loan.name}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant={loan.status === "active" ? "default" : "secondary"}
                className="text-xs"
              >
                {loan.status}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {loan.emiType === "no_cost"
                  ? "No-Cost EMI"
                  : "Reducing Interest"}
              </Badge>
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onViewDetails(loan)}
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onEdit(loan)}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(loan.id)}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 text-sm">
          <div className="text-center p-2 bg-blue-50 rounded">
            <p className="text-xs text-blue-700 font-medium">Principal</p>
            <p className="text-sm font-semibold text-blue-600">
              {formatCurrency(loan.principalAmount)}
            </p>
          </div>
          <div className="text-center p-2 bg-green-50 rounded">
            <p className="text-xs text-green-700 font-medium">EMI Amount</p>
            <p className="text-sm font-semibold text-green-600">
              {formatCurrency(loan.emiAmount)}
            </p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span className="text-green-600">
              Paid: {formatCurrency(totalAmountPaid)}
            </span>
            <span className="text-red-600">
              Left: {formatCurrency(remainingBalance)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>Next EMI: {nextEmiDate.toLocaleDateString()}</span>
        </div>

        {loan.interestRate > 0 && (
          <div className="text-sm">
            <span className="text-gray-600">Interest Rate: </span>
            <span className="font-medium">{loan.interestRate}% p.a.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LoanCard;
