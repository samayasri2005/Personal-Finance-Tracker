import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Target,
  Calculator,
} from "lucide-react";
import { UnifiedBalance, Goal, Loan, LoanTransaction } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface OverviewCardsProps {
  balance: UnifiedBalance | null;
  goals: Goal[];
  loans: Loan[];
  loanTransactions: LoanTransaction[];
}

const OverviewCards = ({
  balance,
  goals,
  loans,
  loanTransactions,
}: OverviewCardsProps) => {
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const totalSavings = goals.reduce((sum, goal) => sum + goal.savedAmount, 0);
  const totalTargetRemaining = goals.reduce(
    (sum, goal) => sum + (goal.targetAmount - goal.savedAmount),
    0,
  );
  const activeLoanEMIs = loans
    .filter((loan) => loan.status === "active")
    .reduce((sum, loan) => sum + loan.emiAmount, 0);

  // Calculate total remaining loan balance using actual transactions
  const totalLoanBalance = loans.reduce((sum, loan) => {
    const loanSpecificTransactions = loanTransactions.filter(
      (t) => t.loanId === loan.id,
    );
    const totalAmountPaid = loanSpecificTransactions.reduce(
      (paidSum, t) => paidSum + t.amount,
      0,
    );
    const totalPayable =
      loan.totalPayableAmount ||
      (loan.emiType === "no_cost"
        ? loan.principalAmount
        : loan.emiAmount * loan.tenureMonths);
    const remaining = Math.max(0, totalPayable - totalAmountPaid);
    return sum + remaining;
  }, 0);

  // Calculate today's due EMIs
  const today = new Date();
  const todaysDueEmis = loans
    .filter((loan) => {
      if (loan.status !== "active") return false;
      const emiDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        loan.emiDate,
      );
      return emiDate.toDateString() === today.toDateString();
    })
    .reduce((sum, loan) => sum + loan.emiAmount, 0);

  const cards = [
    {
      title: "Current Balance",
      value: formatCurrency(balance?.currentBalance || 0),
      icon: Wallet,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Total Income",
      value: formatCurrency(balance?.totalIncome || 0),
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(balance?.totalExpenses || 0),
      icon: TrendingDown,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
    {
      title: "Total Savings",
      value: formatCurrency(totalSavings),
      icon: Target,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      subtitle: `Remaining: ${formatCurrency(totalTargetRemaining)}`,
    },
    {
      title: "Loan Balance",
      value: formatCurrency(totalLoanBalance),
      icon: Calculator,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      subtitle:
        todaysDueEmis > 0
          ? `Due Today: ${formatCurrency(todaysDueEmis)}`
          : `Monthly EMI: ${formatCurrency(activeLoanEMIs)}`,
    },
  ];

  return (
    <div
      className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-2 md:grid-cols-5"} gap-4`}
    >
      {cards.map((card, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle
              className={`text-sm font-medium ${card.color} flex items-center gap-2`}
            >
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className="w-4 h-4" />
              </div>
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            {card.subtitle && (
              <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default OverviewCards;
