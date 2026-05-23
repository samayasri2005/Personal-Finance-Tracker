import { useState } from "react";
import {
  CreditCard,
  AlertCircle,
  Calendar,
  CheckCircle,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loan } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

interface LoanStatusSectionProps {
  loans: Loan[];
  onNavigateToLoans: () => void;
  onMarkEmiPaid: (loanId: string, emiAmount: number) => Promise<void>;
}

const LoanStatusSection = ({
  loans,
  onNavigateToLoans,
  onMarkEmiPaid,
}: LoanStatusSectionProps) => {
  const [processingLoanIds, setProcessingLoanIds] = useState<string[]>([]);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate totals
  const activeLoans = loans.filter((loan) => loan.status === "active");

  // Calculate total payable for a loan (principal + interest)
  const getTotalPayable = (loan: Loan) => {
    if (loan.emiType === "no_cost") {
      return loan.principalAmount; // No interest for no-cost EMI
    }
    return loan.totalPayableAmount || loan.emiAmount * loan.tenureMonths;
  };

  const totalEmiAmount = activeLoans.reduce(
    (sum, loan) => sum + loan.emiAmount,
    0,
  );

  // For dashboard, we'll show a simplified remaining calculation
  // This assumes that remainingPrincipal is updated correctly when EMIs are paid
  const totalRemainingBalance = activeLoans.reduce((sum, loan) => {
    // Use the stored remainingPrincipal if available, otherwise use full principal
    const remainingPrincipal = loan.remainingPrincipal || loan.principalAmount;

    if (loan.emiType === "no_cost") {
      return sum + remainingPrincipal;
    }

    // For interest-bearing loans, calculate proportional remaining total
    const totalPayable = getTotalPayable(loan);
    const principalProgress =
      (loan.principalAmount - remainingPrincipal) / loan.principalAmount;
    const remainingTotal = totalPayable * (1 - principalProgress);

    return sum + Math.max(0, remainingTotal);
  }, 0);

  // Get today's due EMIs
  const today = new Date();
  const todaysDueEmis = activeLoans.filter((loan) => {
    if (typeof loan.emiDate !== "number") return false;
    const emiDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      loan.emiDate,
    );
    return emiDate.toDateString() === today.toDateString();
  });

  // Get upcoming EMIs (next 7 days)
  const upcomingEmis = activeLoans.filter((loan) => {
    if (typeof loan.emiDate !== "number") return false;
    const emiDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      loan.emiDate,
    );
    if (emiDate < today) {
      // If this month's EMI date has passed, check next month
      emiDate.setMonth(emiDate.getMonth() + 1);
    }
    const diffTime = emiDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 7;
  });

  const handleMarkAsPaid = async (loan: Loan) => {
    if (processingLoanIds.includes(loan.id)) return;

    try {
      setProcessingLoanIds((prev) => [...prev, loan.id]);
      await onMarkEmiPaid(loan.id, loan.emiAmount);

      toast({
        title: "EMI Payment Recorded",
        description: `${formatCurrency(loan.emiAmount)} EMI for ${loan.name} has been recorded.`,
      });
    } catch (error) {
      console.error("Error marking EMI as paid:", error);
      toast({
        title: "Error",
        description: "Failed to record EMI payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingLoanIds((prev) => prev.filter((id) => id !== loan.id));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-purple-600" />
            Loan Tracker
          </div>
          <Button
            size="sm"
            onClick={onNavigateToLoans}
            className="bg-purple-600 hover:bg-purple-700"
          >
            View All
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Loan Overview */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <p className="text-xs text-purple-600 font-medium">Active Loans</p>
            <p className="text-lg font-bold text-purple-600">
              {activeLoans.length}
            </p>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-600 font-medium">Monthly EMI</p>
            <p className="text-lg font-bold text-blue-600">
              {formatCurrency(totalEmiAmount)}
            </p>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <p className="text-xs text-orange-600 font-medium">Remaining</p>
            <p className="text-lg font-bold text-orange-600">
              {formatCurrency(totalRemainingBalance)}
            </p>
          </div>
        </div>

        {/* EMI Due Today Alert */}
        {todaysDueEmis.length > 0 && (
          <Alert className="border-orange-200 bg-orange-50">
            <Calendar className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-orange-800">
                {todaysDueEmis.length} EMI(s) due today
              </span>
              <Badge
                variant="secondary"
                className="bg-orange-100 text-orange-800"
              >
                {formatCurrency(
                  todaysDueEmis.reduce((sum, loan) => sum + loan.emiAmount, 0),
                )}
              </Badge>
            </AlertDescription>
          </Alert>
        )}

        {/* Upcoming EMIs Alert */}
        {upcomingEmis.length > 0 && todaysDueEmis.length === 0 && (
          <Alert className="border-blue-200 bg-blue-50">
            <TrendingUp className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-blue-800">
                {upcomingEmis.length} EMI(s) due this week
              </span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                {formatCurrency(
                  upcomingEmis.reduce((sum, loan) => sum + loan.emiAmount, 0),
                )}
              </Badge>
            </AlertDescription>
          </Alert>
        )}

        {/* Action Required - EMIs Due Today */}
        {todaysDueEmis.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">
              EMIs Due Today
            </h4>
            {todaysDueEmis.map((loan) => (
              <div
                key={loan.id}
                className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">
                    {loan.name}
                  </p>
                  <p className="text-xs text-gray-600">
                    EMI: {formatCurrency(loan.emiAmount)} • Due today
                  </p>
                </div>
                <Button
                  onClick={() => handleMarkAsPaid(loan)}
                  disabled={processingLoanIds.includes(loan.id)}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {processingLoanIds.includes(loan.id) ? (
                    <div className="w-4 h-4 animate-spin border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Mark Paid
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Recent Active Loans Summary */}
        {activeLoans.length > 0 && todaysDueEmis.length === 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Active Loans</h4>
            {activeLoans.slice(0, 3).map((loan) => (
              <div
                key={loan.id}
                className="flex items-center justify-between p-2 bg-gray-50 rounded"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium">{loan.name}</p>
                  <p className="text-xs text-gray-600">
                    EMI: {formatCurrency(loan.emiAmount)} • {loan.emiDate}th of
                    each month
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {loan.status}
                </Badge>
              </div>
            ))}
            {activeLoans.length > 3 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateToLoans}
                className="w-full text-xs"
              >
                View {activeLoans.length - 3} more loans
              </Button>
            )}
          </div>
        )}

        {/* Summary when no urgent items */}
        {todaysDueEmis.length === 0 &&
          upcomingEmis.length === 0 &&
          activeLoans.length > 0 && (
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600">✓ No EMIs due this week</p>
              <p className="text-xs text-green-500 mt-1">
                Next EMI payments coming up later
              </p>
            </div>
          )}

        {/* Empty state */}
        {loans.length === 0 && (
          <div className="text-center p-6 text-gray-500">
            <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No loans tracked yet</p>
            <Button size="sm" onClick={onNavigateToLoans} className="mt-2">
              Add First Loan
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LoanStatusSection;
