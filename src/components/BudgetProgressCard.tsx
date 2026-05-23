import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BudgetProgress } from "@/types/budget";
import { AlertTriangle, CheckCircle, XCircle, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetProgressCardProps {
  progress: BudgetProgress;
  categoryName?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

const BudgetProgressCard = ({
  progress,
  categoryName,
  onEdit,
  onDelete,
}: BudgetProgressCardProps) => {
  const { budget, spent, remaining, percentage, status } = progress;

  const getStatusIcon = () => {
    switch (status) {
      case "safe":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "danger":
        return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case "exceeded":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "safe":
        return "text-green-600 bg-green-50 border-green-200";
      case "warning":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "danger":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "exceeded":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-green-600 bg-green-50 border-green-200";
    }
  };

  const getProgressColor = () => {
    switch (status) {
      case "safe":
        return "bg-green-500";
      case "warning":
        return "bg-yellow-500";
      case "danger":
        return "bg-orange-500";
      case "exceeded":
        return "bg-red-500";
      default:
        return "bg-green-500";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "safe":
        return "On Track";
      case "warning":
        return "Approaching Limit";
      case "danger":
        return "Near Limit";
      case "exceeded":
        return "Budget Exceeded";
      default:
        return "On Track";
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

  return (
    <Card className="relative">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{budget.name}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {budget.period}
              </Badge>
              {budget.budget_type === "category" && categoryName && (
                <Badge variant="secondary" className="text-xs">
                  {categoryName}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="h-8 w-8 p-0"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <div className="flex items-center gap-1">
              {getStatusIcon()}
              <span
                className={cn(
                  "text-sm font-medium",
                  getStatusColor().split(" ")[0],
                )}
              >
                {getStatusText()}
              </span>
            </div>
          </div>

          <Progress value={Math.min(percentage, 100)} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{percentage.toFixed(1)}% used</span>
            <span>
              {formatCurrency(spent)} of {formatCurrency(budget.amount)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Spent</p>
            <p className="text-lg font-semibold text-red-600">
              {formatCurrency(spent)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {status === "exceeded" ? "Over Budget" : "Remaining"}
            </p>
            <p
              className={cn(
                "text-lg font-semibold",
                status === "exceeded" ? "text-red-600" : "text-green-600",
              )}
            >
              {status === "exceeded"
                ? `+${formatCurrency(spent - budget.amount)}`
                : formatCurrency(remaining)}
            </p>
          </div>
        </div>

        {status === "exceeded" && (
          <div
            className={cn(
              "p-3 rounded-lg border-l-4",
              "border-red-500 bg-red-50 text-red-700",
            )}
          >
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              <p className="text-sm font-medium">Budget Exceeded</p>
            </div>
            <p className="text-xs mt-1">
              You've spent {formatCurrency(spent - budget.amount)} more than
              your budget.
            </p>
          </div>
        )}

        {status === "danger" && (
          <div
            className={cn(
              "p-3 rounded-lg border-l-4",
              "border-orange-500 bg-orange-50 text-orange-700",
            )}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <p className="text-sm font-medium">Near Budget Limit</p>
            </div>
            <p className="text-xs mt-1">
              You have {formatCurrency(remaining)} left in your budget.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BudgetProgressCard;
