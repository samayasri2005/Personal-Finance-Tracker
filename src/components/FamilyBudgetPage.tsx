import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  PiggyBank,
  Plus,
  Calendar,
  Users,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Target,
  Activity,
  CheckCircle,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { User } from "@supabase/supabase-js";
import AddSharedBudgetDialog from "./AddSharedBudgetDialog";
import { format, isAfter, isBefore } from "date-fns";

interface FamilyBudgetPageProps {
  user: User;
}

const FamilyBudgetPage: React.FC<FamilyBudgetPageProps> = ({ user }) => {
  const {
    sharedBudgets,
    familyExpenses,
    familyMembers,
    canUserPerformAction,
    refreshFamilyData,
  } = useFamilyContext();

  const [showAddBudget, setShowAddBudget] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  // Calculate budget statistics
  const calculateBudgetStats = (budget: any) => {
    const now = new Date();
    const startDate = new Date(budget.start_date);
    const endDate = new Date(budget.end_date);

    // Filter expenses within budget period
    const budgetExpenses = familyExpenses.filter((expense) => {
      const expenseDate = new Date(expense.expense_date);
      return (
        expenseDate >= startDate &&
        expenseDate <= endDate &&
        expense.is_approved
      );
    });

    const totalSpent = budgetExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    const percentage =
      budget.total_amount > 0 ? (totalSpent / budget.total_amount) * 100 : 0;
    const remaining = Math.max(0, budget.total_amount - totalSpent);

    // Member-wise breakdown
    const memberBreakdown = familyMembers
      .map((member) => {
        const memberExpenses = budgetExpenses.filter(
          (expense) => expense.paid_by === member.user_id,
        );
        const memberTotal = memberExpenses.reduce(
          (sum, expense) => sum + expense.amount,
          0,
        );
        return {
          member,
          amount: memberTotal,
          transactions: memberExpenses.length,
        };
      })
      .filter((breakdown) => breakdown.amount > 0);

    const isActive =
      (isAfter(endDate, now) && isBefore(startDate, now)) ||
      (isBefore(startDate, now) && isAfter(endDate, now));
    const isOverBudget = totalSpent > budget.total_amount;
    const isNearLimit = percentage >= 80 && percentage < 100;

    return {
      totalSpent,
      percentage,
      remaining,
      memberBreakdown,
      isActive,
      isOverBudget,
      isNearLimit,
      expenseCount: budgetExpenses.length,
    };
  };

  // Filter budgets
  const activeBudgets = sharedBudgets.filter((budget) => {
    const stats = calculateBudgetStats(budget);
    return stats.isActive;
  });

  const completedBudgets = sharedBudgets.filter((budget) => {
    const stats = calculateBudgetStats(budget);
    return !stats.isActive;
  });

  const getBudgetStatusBadge = (budget: any, stats: any) => {
    if (stats.isOverBudget) {
      return <Badge variant="destructive">Over Budget</Badge>;
    }
    if (stats.isNearLimit) {
      return <Badge className="bg-yellow-500">Near Limit</Badge>;
    }
    if (stats.isActive) {
      return <Badge variant="secondary">Active</Badge>;
    }
    return <Badge variant="outline">Completed</Badge>;
  };

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 100) return "bg-red-500";
    if (percentage >= 80) return "bg-yellow-500";
    return "bg-green-500";
  };

  const renderBudgetCard = (budget: any) => {
    const stats = calculateBudgetStats(budget);

    return (
      <Card key={budget.id} className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <PiggyBank className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg">{budget.name}</CardTitle>
                <p className="text-sm text-gray-600">
                  {format(new Date(budget.start_date), "MMM dd")} -{" "}
                  {format(new Date(budget.end_date), "MMM dd, yyyy")}
                </p>
              </div>
            </div>
            {getBudgetStatusBadge(budget, stats)}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Budget Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Spent: ₹{stats.totalSpent.toLocaleString()}</span>
              <span>Budget: ₹{budget.total_amount.toLocaleString()}</span>
            </div>
            <div className="relative">
              <Progress
                value={Math.min(stats.percentage, 100)}
                className="h-3"
              />
              <div
                className={`absolute top-0 left-0 h-3 rounded-full transition-all ${getProgressBarColor(stats.percentage)}`}
                style={{ width: `${Math.min(stats.percentage, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>{stats.percentage.toFixed(1)}% used</span>
              <span>₹{stats.remaining.toLocaleString()} remaining</span>
            </div>
          </div>

          {/* Warnings */}
          {stats.isOverBudget && (
            <Alert className="bg-red-50 border-red-200">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                Budget exceeded by ₹
                {(stats.totalSpent - budget.total_amount).toLocaleString()}!
              </AlertDescription>
            </Alert>
          )}

          {stats.isNearLimit && !stats.isOverBudget && (
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                Approaching budget limit! Only ₹
                {stats.remaining.toLocaleString()} remaining.
              </AlertDescription>
            </Alert>
          )}

          {/* Member Breakdown */}
          {stats.memberBreakdown.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <Users className="w-4 h-4" />
                Member Spending
              </h4>
              <div className="space-y-2">
                {stats.memberBreakdown.map((breakdown) => (
                  <div
                    key={breakdown.member.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                        {breakdown.member.display_name?.[0] ||
                          breakdown.member.email[0].toUpperCase()}
                      </div>
                      <span className="text-sm">
                        {breakdown.member.display_name ||
                          breakdown.member.email.split("@")[0]}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">
                        ₹{breakdown.amount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-600">
                        {breakdown.transactions} transactions
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contributors */}
          <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t">
            <span>{budget.contributors.length} contributors</span>
            <span>{stats.expenseCount} transactions</span>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Family Budgets</h2>
          <p className="text-gray-600">
            Manage shared family budgets and track spending
          </p>
        </div>
        {canUserPerformAction("edit_shared_budget") && (
          <Button
            onClick={() => setShowAddBudget(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Budget
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budgets</CardTitle>
            <PiggyBank className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sharedBudgets.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeBudgets.length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Allocated
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹
              {activeBudgets
                .reduce((sum, budget) => sum + budget.total_amount, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">This period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹
              {activeBudgets
                .reduce((sum, budget) => {
                  const stats = calculateBudgetStats(budget);
                  return sum + stats.totalSpent;
                }, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all budgets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Usage</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeBudgets.length > 0
                ? (
                    activeBudgets.reduce((sum, budget) => {
                      const stats = calculateBudgetStats(budget);
                      return sum + stats.percentage;
                    }, 0) / activeBudgets.length
                  ).toFixed(1)
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">
              Of allocated budgets
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Budget Lists */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="active">
            Active Budgets ({activeBudgets.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedBudgets.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeBudgets.length > 0 ? (
            <div className="grid gap-4">
              {activeBudgets.map(renderBudgetCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <PiggyBank className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No active budgets</p>
                <p className="text-sm text-gray-400 mb-4">
                  Create your first family budget to start tracking shared
                  expenses
                </p>
                {canUserPerformAction("edit_shared_budget") && (
                  <Button onClick={() => setShowAddBudget(true)}>
                    Create First Budget
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedBudgets.length > 0 ? (
            <div className="grid gap-4">
              {completedBudgets.map(renderBudgetCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No completed budgets yet</p>
                <p className="text-sm text-gray-400">
                  Completed budgets will appear here
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Budget Dialog */}
      {showAddBudget && (
        <AddSharedBudgetDialog
          open={showAddBudget}
          onOpenChange={setShowAddBudget}
        />
      )}
    </div>
  );
};

export default FamilyBudgetPage;
