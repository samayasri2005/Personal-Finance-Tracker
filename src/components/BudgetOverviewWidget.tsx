import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BudgetProgress } from "@/types/budget";
import { Target, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetOverviewWidgetProps {
  budgetProgress: BudgetProgress[];
  onNavigateToBudgets: () => void;
}

const BudgetOverviewWidget = ({
  budgetProgress,
  onNavigateToBudgets,
}: BudgetOverviewWidgetProps) => {
  const exceededBudgets = budgetProgress.filter((p) => p.status === "exceeded");
  const warningBudgets = budgetProgress.filter(
    (p) => p.status === "warning" || p.status === "danger",
  );

  const totalBudgetAmount = budgetProgress.reduce(
    (sum, p) => sum + p.budget.amount,
    0,
  );
  const totalSpent = budgetProgress.reduce((sum, p) => sum + p.spent, 0);
  const overallPercentage =
    totalBudgetAmount > 0 ? (totalSpent / totalBudgetAmount) * 100 : 0;

  const getOverallStatus = () => {
    if (overallPercentage >= 100) return "exceeded";
    if (overallPercentage >= 90) return "danger";
    if (overallPercentage >= 80) return "warning";
    return "safe";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "safe":
        return "text-green-600";
      case "warning":
        return "text-yellow-600";
      case "danger":
        return "text-orange-600";
      case "exceeded":
        return "text-red-600";
      default:
        return "text-green-600";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (budgetProgress.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            Budget Tracking
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="text-center">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-sm text-gray-600 mb-4">
              No budgets set up yet. Start tracking your spending with budgets.
            </p>
            <Button onClick={onNavigateToBudgets} variant="outline" size="sm">
              Create Budget
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-600" />
          Budget Overview
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onNavigateToBudgets}>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Budget Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Overall Progress</span>
            <span
              className={cn(
                "text-sm font-medium",
                getStatusColor(getOverallStatus()),
              )}
            >
              {Math.min(overallPercentage, 100).toFixed(1)}%
            </span>
          </div>
          <Progress value={Math.min(overallPercentage, 100)} className="h-2" />
          <div className="flex justify-between text-xs text-gray-600">
            <span>{formatCurrency(totalSpent)} spent</span>
            <span>{formatCurrency(totalBudgetAmount)} budgeted</span>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">
              {budgetProgress.filter((p) => p.status === "safe").length} On
              Track
            </span>
          </div>
          {warningBudgets.length > 0 && (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-gray-600">
                {warningBudgets.length} Warning
              </span>
            </div>
          )}
          {exceededBudgets.length > 0 && (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-gray-600">
                {exceededBudgets.length} Exceeded
              </span>
            </div>
          )}
        </div>

        {/* Alert Section */}
        {(exceededBudgets.length > 0 || warningBudgets.length > 0) && (
          <div className="pt-2 border-t">
            {exceededBudgets.length > 0 && (
              <div className="flex items-center gap-2 text-red-600 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {exceededBudgets.length} budget
                  {exceededBudgets.length > 1 ? "s" : ""} exceeded
                </span>
              </div>
            )}

            {/* Show top 2 problematic budgets */}
            <div className="space-y-1">
              {[...exceededBudgets, ...warningBudgets]
                .slice(0, 2)
                .map((progress) => (
                  <div
                    key={progress.budget.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="truncate flex-1 mr-2">
                      {progress.budget.name}
                    </span>
                    <Badge
                      variant={
                        progress.status === "exceeded"
                          ? "destructive"
                          : "secondary"
                      }
                      className="text-xs"
                    >
                      {progress.percentage.toFixed(0)}%
                    </Badge>
                  </div>
                ))}

              {exceededBudgets.length + warningBudgets.length > 2 && (
                <button
                  onClick={onNavigateToBudgets}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  View {exceededBudgets.length + warningBudgets.length - 2} more
                </button>
              )}
            </div>
          </div>
        )}

        <Button
          onClick={onNavigateToBudgets}
          variant="outline"
          size="sm"
          className="w-full"
        >
          Manage Budgets
        </Button>
      </CardContent>
    </Card>
  );
};

export default BudgetOverviewWidget;
