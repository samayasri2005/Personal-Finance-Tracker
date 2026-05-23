
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Users, Clock } from "lucide-react";
import { LendingTransaction, Goal, Expense, UserBalance } from "@/types/financial";

interface FinancialSummaryCardsProps {
  mode: 'lending' | 'overview' | 'expenses';
  lendingTransactions?: LendingTransaction[];
  goals?: Goal[];
  expenses?: Expense[];
  balance?: UserBalance | null;
  timeFilter?: 'today' | 'week' | 'month' | 'all';
}

const FinancialSummaryCards = ({ 
  mode, 
  lendingTransactions = [],
  goals = [],
  expenses = [],
  balance,
  timeFilter = 'month'
}: FinancialSummaryCardsProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (mode === 'lending') {
    const totalLent = lendingTransactions
      .filter(t => t.type === 'given' && t.status === 'pending')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalBorrowed = lendingTransactions
      .filter(t => t.type === 'received' && t.status === 'pending')
      .reduce((sum, t) => sum + t.amount, 0);

    const pendingCount = lendingTransactions.filter(t => t.status === 'pending').length;
    const settledCount = lendingTransactions.filter(t => t.status === 'settled').length;

    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-red-600 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Money Lent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-700">{formatCurrency(totalLent)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Money Borrowed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalBorrowed)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-orange-600 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-700">{pendingCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Settled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-700">{settledCount}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === 'expenses') {
    const totalExpenses = expenses
      .filter(exp => exp.type === 'debit')
      .reduce((sum, exp) => sum + exp.amount, 0);

    const totalIncome = expenses
      .filter(exp => exp.type === 'credit')
      .reduce((sum, exp) => sum + exp.amount, 0);

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-red-600 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-700">{formatCurrency(totalExpenses)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Total Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalIncome)}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === 'overview') {
    const totalSavings = goals.reduce((sum, goal) => sum + goal.savedAmount, 0);
    const totalExpenses = expenses
      .filter(exp => exp.type === 'debit')
      .reduce((sum, exp) => sum + exp.amount, 0);

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-blue-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-700">{formatCurrency(balance?.currentBalance || 0)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalSavings)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-red-600 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-700">{formatCurrency(totalExpenses)}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};

export default FinancialSummaryCards;
