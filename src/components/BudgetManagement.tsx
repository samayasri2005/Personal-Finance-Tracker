import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useBudgets } from "@/hooks/useBudgets";
import { User } from "@supabase/supabase-js";
import { Category, Expense } from "@/types/financial";
import { Budget } from "@/types/budget";
import AddBudgetDialog from "./AddBudgetDialog";
import EditBudgetDialog from "./EditBudgetDialog";
import BudgetProgressCard from "./BudgetProgressCard";
import { Plus, TrendingUp, AlertTriangle, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetManagementProps {
  user: User | null;
  expenses: Expense[];
  categories: Category[];
}

const BudgetManagement = ({
  user,
  expenses,
  categories,
}: BudgetManagementProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const {
    budgets,
    budgetAlerts,
    budgetProgress,
    loading,
    createBudget,
    updateBudget,
    deleteBudget,
    markAlertAsRead,
  } = useBudgets(user, expenses);

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || "Unknown";
  };

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setShowEditDialog(true);
  };

  const budgetStats = {
    total: budgets.length,
    active: budgets.filter((b) => b.is_active).length,
    exceeded: budgetProgress.filter((p) => p.status === "exceeded").length,
    warning: budgetProgress.filter(
      (p) => p.status === "warning" || p.status === "danger",
    ).length,
  };

  const totalBudgetAmount = budgets.reduce(
    (sum, budget) => sum + budget.amount,
    0,
  );
  const totalSpent = budgetProgress.reduce(
    (sum, progress) => sum + progress.spent,
    0,
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading budgets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Budget Management
          </h1>
          <p className="text-gray-600 mt-1">
            Track your spending and stay within your budget limits
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Budget
        </Button>
      </div>

      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <CardTitle className="text-orange-800">Budget Alerts</CardTitle>
              <Badge variant="destructive" className="ml-2">
                {budgetAlerts.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {budgetAlerts.map((alert) => {
              const budget = budgets.find((b) => b.id === alert.budget_id);
              return (
                <div
                  key={alert.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {budget?.name} - {alert.threshold_percentage}% threshold
                      reached
                    </p>
                    <p className="text-xs text-gray-600">
                      Spent ₹{alert.amount_spent.toLocaleString()} of ₹
                      {alert.budget_amount.toLocaleString()}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markAlertAsRead(alert.id)}
                  >
                    Dismiss
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Budget Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Budgets
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {budgetStats.total}
                </p>
              </div>
              <Target className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Budget Amount
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{totalBudgetAmount.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-red-600">
                  ₹{totalSpent.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            budgetStats.exceeded > 0
              ? "border-red-200 bg-red-50"
              : "border-green-200 bg-green-50",
          )}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {budgetStats.exceeded > 0 ? "Exceeded" : "On Track"}
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold",
                    budgetStats.exceeded > 0
                      ? "text-red-600"
                      : "text-green-600",
                  )}
                >
                  {budgetStats.exceeded > 0
                    ? budgetStats.exceeded
                    : budgetStats.active}
                </p>
              </div>
              <AlertTriangle
                className={cn(
                  "w-8 h-8",
                  budgetStats.exceeded > 0 ? "text-red-600" : "text-green-600",
                )}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress Cards */}
      {budgets.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Active Budgets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgetProgress.map((progress) => (
              <BudgetProgressCard
                key={progress.budget.id}
                progress={progress}
                categoryName={
                  progress.budget.category_id
                    ? getCategoryName(progress.budget.category_id)
                    : undefined
                }
                onEdit={() => handleEditBudget(progress.budget)}
                onDelete={() => deleteBudget(progress.budget.id)}
              />
            ))}
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Target className="w-16 h-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Budgets Yet
            </h3>
            <p className="text-gray-600 text-center mb-6 max-w-md">
              Start tracking your spending by creating your first budget. Set
              limits for total spending or specific categories.
            </p>
            <Button onClick={() => setShowAddDialog(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Your First Budget
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Budget Dialog */}
      <AddBudgetDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onCreateBudget={createBudget}
        categories={categories}
      />

      {/* Edit Budget Dialog */}
      <EditBudgetDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        budget={editingBudget}
        categories={categories}
        onUpdateBudget={updateBudget}
        onDeleteBudget={deleteBudget}
      />
    </div>
  );
};

export default BudgetManagement;
