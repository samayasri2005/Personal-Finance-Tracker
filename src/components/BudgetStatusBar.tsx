import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BudgetProgress } from "@/types/budget";
import { AlertTriangle, TrendingUp, PiggyBank } from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetStatusBarProps {
  budgetProgress: BudgetProgress[];
  onNavigateToBudgets: () => void;
}

const BudgetStatusBar = ({
  budgetProgress,
  onNavigateToBudgets,
}: BudgetStatusBarProps) => {
  const totalBudgets = budgetProgress.filter(
    (p) => p.budget.budget_type === "total",
  );
  const categoryBudgets = budgetProgress.filter(
    (p) => p.budget.budget_type === "category",
  );

  const criticalBudgets = budgetProgress.filter(
    (p) => p.status === "exceeded" || p.status === "danger",
  );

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
      <Card className="border-dashed border-gray-300">
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <PiggyBank className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-700">
                Budget Tracking
              </p>
              <p className="text-xs text-gray-500">
                Set up budgets to track your spending limits
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onNavigateToBudgets}>
            Set Budget
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {/* Critical Budget Alerts */}
      {criticalBudgets.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-orange-800">
                    Budget Alert{criticalBudgets.length > 1 ? "s" : ""}
                  </p>
                  <p className="text-xs text-orange-600">
                    {criticalBudgets.length} budget
                    {criticalBudgets.length > 1 ? "s" : ""} need
                    {criticalBudgets.length === 1 ? "s" : ""} attention
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={onNavigateToBudgets}>
                View Details
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Budget Overview */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium">Budget Overview</span>
            </div>
            <Button variant="ghost" size="sm" onClick={onNavigateToBudgets}>
              Manage
            </Button>
          </div>

          <div className="space-y-3">
            {/* Total Budget Summary */}
            {totalBudgets.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Total Budget</span>
                  <span className="font-medium">
                    {totalBudgets[0].percentage.toFixed(1)}% used
                  </span>
                </div>
                <Progress
                  value={Math.min(totalBudgets[0].percentage, 100)}
                  className="h-1.5"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{formatCurrency(totalBudgets[0].spent)}</span>
                  <span>{formatCurrency(totalBudgets[0].budget.amount)}</span>
                </div>
              </div>
            )}

            {/* Category Budget Indicators */}
            {categoryBudgets.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-2 border-t">
                {categoryBudgets.slice(0, 4).map((progress) => (
                  <Badge
                    key={progress.budget.id}
                    variant={
                      progress.status === "exceeded"
                        ? "destructive"
                        : progress.status === "danger" ||
                            progress.status === "warning"
                          ? "secondary"
                          : "outline"
                    }
                    className="text-xs"
                  >
                    {progress.budget.name.split(" ")[0]}{" "}
                    {progress.percentage.toFixed(0)}%
                  </Badge>
                ))}
                {categoryBudgets.length > 4 && (
                  <Badge variant="outline" className="text-xs">
                    +{categoryBudgets.length - 4} more
                  </Badge>
                )}
              </div>
            )}

            {/* Quick Stats */}
            <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t">
              <span>
                {budgetProgress.length} active budget
                {budgetProgress.length > 1 ? "s" : ""}
              </span>
              <span>
                {budgetProgress.filter((p) => p.status === "safe").length} on
                track
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BudgetStatusBar;
