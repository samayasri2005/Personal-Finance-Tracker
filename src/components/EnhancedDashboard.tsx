import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  CreditCard,
  AlertTriangle,
  Calendar,
  PieChart,
  BarChart3,
  Wallet,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { format, subDays, isWithinInterval } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
} from "recharts";
import {
  UserBalance,
  Goal,
  Expense,
  LendingTransaction,
  MoneySource,
  Loan,
  LoanTransaction,
} from "@/types/financial";
import { User } from "@supabase/supabase-js";
import { useIsMobile } from "@/hooks/use-mobile";

interface EnhancedDashboardProps {
  balance: UserBalance | null;
  goals: Goal[];
  expenses: Expense[];
  lendingTransactions: LendingTransaction[];
  moneySources: MoneySource[];
  loans: Loan[];
  loanTransactions: LoanTransaction[];
  user: User | null;
  onNavigateToPage: (page: string) => void;
}

const EnhancedDashboard = ({
  balance,
  goals,
  expenses,
  lendingTransactions,
  moneySources,
  loans,
  loanTransactions,
  user,
  onNavigateToPage,
}: EnhancedDashboardProps) => {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [timeRange, setTimeRange] = useState("7d");
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Enhanced analytics calculations
  const analytics = useMemo(() => {
    const now = new Date();
    const daysMap = { "7d": 7, "30d": 30, "90d": 90 };
    const days = daysMap[timeRange as keyof typeof daysMap] || 7;
    const startDate = subDays(now, days);

    // Filter expenses by time range
    const recentExpenses = expenses.filter((expense) =>
      isWithinInterval(new Date(expense.date), { start: startDate, end: now }),
    );

    // Income and expense totals
    const totalIncome = recentExpenses
      .filter((e) => e.type === "credit")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalExpenses = recentExpenses
      .filter((e) => e.type === "debit")
      .reduce((sum, e) => sum + e.amount, 0);

    // Net worth calculation
    const savingsTotal = goals.reduce((sum, g) => sum + g.savedAmount, 0);
    const loanTotal = loans.reduce(
      (sum, l) => sum + (l.remainingBalance || l.principalAmount),
      0,
    );
    const netWorth = (balance?.currentBalance || 0) + savingsTotal - loanTotal;

    // Goals progress
    const goalsProgress = goals.map((goal) => ({
      name: goal.name,
      progress: (goal.savedAmount / goal.targetAmount) * 100,
      saved: goal.savedAmount,
      target: goal.targetAmount,
    }));

    // Monthly trends for chart
    const monthlyData = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(now, i);
      const dayExpenses = expenses.filter(
        (e) =>
          format(new Date(e.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd"),
      );

      monthlyData.push({
        date: format(date, "MMM dd"),
        income: dayExpenses
          .filter((e) => e.type === "credit")
          .reduce((sum, e) => sum + e.amount, 0),
        expenses: dayExpenses
          .filter((e) => e.type === "debit")
          .reduce((sum, e) => sum + e.amount, 0),
      });
    }

    // Category-wise expenses
    const categoryExpenses = recentExpenses
      .filter((e) => e.type === "debit")
      .reduce(
        (acc, expense) => {
          const category = expense.category || "Other";
          acc[category] = (acc[category] || 0) + expense.amount;
          return acc;
        },
        {} as Record<string, number>,
      );

    const categoryData = Object.entries(categoryExpenses).map(
      ([name, value]) => ({
        name,
        value,
      }),
    );

    // Upcoming dues
    const upcomingDues = [
      ...loans
        .filter((loan) => loan.nextEmiDate)
        .map((loan) => ({
          type: "EMI",
          description: loan.name,
          amount: loan.emiAmount,
          date: loan.nextEmiDate!,
          priority: "high" as const,
        })),
      ...lendingTransactions
        .filter((t) => t.dueDate && t.status === "active")
        .map((t) => ({
          type: "Money Circle",
          description: `${t.personName} repayment`,
          amount: t.amount,
          date: t.dueDate!,
          priority: "medium" as const,
        })),
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      totalIncome,
      totalExpenses,
      netIncome: totalIncome - totalExpenses,
      netWorth,
      savingsTotal,
      loanTotal,
      goalsProgress,
      monthlyData,
      categoryData,
      upcomingDues: upcomingDues.slice(0, 5),
    };
  }, [expenses, goals, loans, lendingTransactions, balance, timeRange]);

  const COLORS = [
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#8B5CF6",
    "#EC4899",
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Financial Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Your complete financial overview</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
          >
            {isBalanceVisible ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            {isBalanceVisible ? "Hide" : "Show"} Amounts
          </Button>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        {["7d", "30d", "90d"].map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange(range)}
          >
            {range === "7d"
              ? "7 Days"
              : range === "30d"
                ? "30 Days"
                : "90 Days"}
          </Button>
        ))}
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center">
              <Wallet className="w-4 h-4 mr-2" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {isBalanceVisible
                ? formatCurrency(balance?.currentBalance || 0)
                : "••••••"}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              Net Worth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {isBalanceVisible ? formatCurrency(analytics.netWorth) : "••••••"}
            </div>
            <p className="text-xs text-green-500 mt-1">Assets - Liabilities</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-700 flex items-center">
              <Target className="w-4 h-4 mr-2" />
              Savings Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {isBalanceVisible
                ? formatCurrency(analytics.savingsTotal)
                : "••••••"}
            </div>
            <p className="text-xs text-orange-500 mt-1">
              {goals.filter((g) => g.savedAmount >= g.targetAmount).length}{" "}
              goals completed
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-700 flex items-center">
              <CreditCard className="w-4 h-4 mr-2" />
              Total Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {isBalanceVisible
                ? formatCurrency(analytics.loanTotal)
                : "••••••"}
            </div>
            <p className="text-xs text-red-500 mt-1">
              {loans.length} active loans
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Income vs Expenses Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stackId="1"
                  stroke="#10B981"
                  fill="#10B981"
                  opacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stackId="2"
                  stroke="#EF4444"
                  fill="#EF4444"
                  opacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category-wise Expenses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              Expense Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={analytics.categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {analytics.categoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Goals Progress and Upcoming Dues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Goals Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Goals Progress
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateToPage("goals")}
            >
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics.goalsProgress.slice(0, 3).map((goal, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{goal.name}</span>
                  <span className="text-gray-600">
                    {isBalanceVisible
                      ? `${formatCurrency(goal.saved)} / ${formatCurrency(goal.target)}`
                      : "••••••"}
                  </span>
                </div>
                <Progress value={goal.progress} className="h-2" />
                <div className="text-xs text-gray-500">
                  {goal.progress.toFixed(1)}% complete
                </div>
              </div>
            ))}
            {analytics.goalsProgress.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No goals set yet</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => onNavigateToPage("goals")}
                >
                  Create Your First Goal
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Dues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Upcoming Payments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analytics.upcomingDues.map((due, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      due.priority === "high"
                        ? "bg-red-500"
                        : due.priority === "medium"
                          ? "bg-yellow-500"
                          : "bg-green-500"
                    }`}
                  />
                  <div>
                    <p className="font-medium text-sm">{due.description}</p>
                    <p className="text-xs text-gray-600">
                      {format(new Date(due.date), "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">
                    {isBalanceVisible ? formatCurrency(due.amount) : "••••••"}
                  </p>
                  <Badge variant="outline" className="text-xs">
                    {due.type}
                  </Badge>
                </div>
              </div>
            ))}
            {analytics.upcomingDues.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No upcoming payments</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => onNavigateToPage("expenses")}
            >
              <DollarSign className="w-6 h-6 mb-2" />
              Add Expense
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => onNavigateToPage("goals")}
            >
              <Target className="w-6 h-6 mb-2" />
              Set Goal
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => onNavigateToPage("lending")}
            >
              <Users className="w-6 h-6 mb-2" />
              Money Circle
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => onNavigateToPage("loans")}
            >
              <CreditCard className="w-6 h-6 mb-2" />
              Manage Loans
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedDashboard;
