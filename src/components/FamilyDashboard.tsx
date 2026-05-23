import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  PiggyBank,
  Target,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  Plus,
  Calendar,
  DollarSign,
  Activity,
  Crown,
  Shield,
  Baby,
  Settings,
  ArrowRightLeft,
  Bell,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { User } from "@supabase/supabase-js";
import FamilySettings from "./FamilySettings";
import FamilyBudgetPage from "./FamilyBudgetPage";
import FamilyGoalsPage from "./FamilyGoalsPage";
import FamilyTransactionsPage from "./FamilyTransactionsPage";
import FamilyNotificationCenter from "./FamilyNotificationCenter";
import AddSharedBudgetDialog from "./AddSharedBudgetDialog";
import AddSharedGoalDialog from "./AddSharedGoalDialog";
import AddFamilyExpenseDialog from "./AddFamilyExpenseDialog";
import FamilyExpensesList from "./FamilyExpensesList";
import { format, isAfter, isBefore, addDays } from "date-fns";

interface FamilyDashboardProps {
  user: User;
}

const FamilyDashboard: React.FC<FamilyDashboardProps> = ({ user }) => {
  const {
    currentFamily,
    familyMembers,
    userFamilyRole,
    familyPermissions,
    sharedBudgets,
    sharedGoals,
    familyExpenses,
    familyLoans,
    canUserPerformAction,
    getFilteredDataForUser,
  } = useFamilyContext();

  const [activeTab, setActiveTab] = useState("overview");
  const [showSettings, setShowSettings] = useState(false);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Get filtered data based on user permissions
  const filteredData = getFilteredDataForUser();

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "member":
        return <Shield className="w-4 h-4 text-blue-500" />;
      case "child":
        return <Baby className="w-4 h-4 text-purple-500" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "default";
      case "member":
        return "secondary";
      case "child":
        return "outline";
      default:
        return "secondary";
    }
  };

  // Calculate summary statistics
  const totalSharedBudget = filteredData.budgets.reduce(
    (sum, budget) => sum + budget.total_amount,
    0,
  );
  const totalSpentOnBudgets = filteredData.budgets.reduce(
    (sum, budget) => sum + budget.spent_amount,
    0,
  );
  const totalSharedGoals = filteredData.goals.reduce(
    (sum, goal) => sum + goal.target_amount,
    0,
  );
  const totalSavedForGoals = filteredData.goals.reduce(
    (sum, goal) => sum + goal.saved_amount,
    0,
  );

  // Get recent family activities (expenses)
  const recentExpenses = filteredData.expenses
    .filter((expense) =>
      isAfter(new Date(expense.expense_date), addDays(new Date(), -7)),
    )
    .slice(0, 5);

  // Get upcoming reminders
  const upcomingReminders = [
    ...filteredData.budgets
      .filter(
        (budget) =>
          isAfter(new Date(budget.end_date), new Date()) &&
          isBefore(new Date(budget.end_date), addDays(new Date(), 7)),
      )
      .map((budget) => ({
        type: "budget_ending",
        title: `Budget "${budget.name}" ending soon`,
        date: budget.end_date,
        priority: "medium" as const,
      })),
    ...familyLoans
      .filter(
        (loan) =>
          isAfter(new Date(loan.next_payment_date), new Date()) &&
          isBefore(new Date(loan.next_payment_date), addDays(new Date(), 3)),
      )
      .map((loan) => ({
        type: "loan_payment",
        title: `Loan payment due: ${loan.name}`,
        date: loan.next_payment_date,
        priority: "high" as const,
      })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (!currentFamily) {
    return (
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center gap-2 justify-center">
              <Users className="w-6 h-6" />
              No Family Group
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center text-gray-600">
            <p>You're not part of any family group yet.</p>
            <p className="mt-2">
              Create or join a family group to access family features.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Family Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">{currentFamily.name}</CardTitle>
                <p className="text-gray-600">
                  {familyMembers.length} member
                  {familyMembers.length !== 1 ? "s" : ""} • Your role:{" "}
                  <span className="inline-flex items-center gap-1 ml-1">
                    {getRoleIcon(userFamilyRole!)}
                    <span className="capitalize font-medium">
                      {userFamilyRole}
                    </span>
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FamilyNotificationCenter
                user={user}
                isOpen={showNotifications}
                onOpenChange={setShowNotifications}
              />
              {canUserPerformAction("manage_members") && (
                <Button
                  variant="outline"
                  onClick={() => setShowSettings(true)}
                  className="flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Family Settings
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Family Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Shared Budgets
            </CardTitle>
            <PiggyBank className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{totalSharedBudget.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              ₹{totalSpentOnBudgets.toLocaleString()} spent
            </p>
            <div className="mt-2">
              <Progress
                value={
                  totalSharedBudget > 0
                    ? (totalSpentOnBudgets / totalSharedBudget) * 100
                    : 0
                }
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Family Goals</CardTitle>
            <Target className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{totalSavedForGoals.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              of ₹{totalSharedGoals.toLocaleString()} target
            </p>
            <div className="mt-2">
              <Progress
                value={
                  totalSharedGoals > 0
                    ? (totalSavedForGoals / totalSharedGoals) * 100
                    : 0
                }
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Expenses
            </CardTitle>
            <Activity className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentExpenses.length}</div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
            <div className="mt-2 text-sm">
              ₹
              {recentExpenses
                .reduce((sum, exp) => sum + exp.amount, 0)
                .toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Family Members
            </CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{familyMembers.length}</div>
            <div className="mt-2 space-y-1">
              {familyMembers.slice(0, 2).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-2 text-xs"
                >
                  {getRoleIcon(member.role)}
                  <span className="truncate">
                    {member.display_name || member.email.split("@")[0]}
                  </span>
                  <Badge
                    variant={getRoleBadgeVariant(member.role)}
                    className="text-xs"
                  >
                    {member.role}
                  </Badge>
                </div>
              ))}
              {familyMembers.length > 2 && (
                <p className="text-xs text-gray-500">
                  +{familyMembers.length - 2} more
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reminders */}
      {upcomingReminders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Upcoming Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingReminders.map((reminder, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg"
                >
                  <AlertTriangle
                    className={`w-4 h-4 ${
                      reminder.priority === "high"
                        ? "text-red-500"
                        : reminder.priority === "medium"
                          ? "text-yellow-500"
                          : "text-blue-500"
                    }`}
                  />
                  <div className="flex-1">
                    <p className="font-medium">{reminder.title}</p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(reminder.date), "MMM dd, yyyy")}
                    </p>
                  </div>
                  <Badge
                    variant={
                      reminder.priority === "high" ? "destructive" : "secondary"
                    }
                  >
                    {reminder.priority}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Family Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="transactions">Transfers</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Family Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {recentExpenses.length > 0 ? (
                <div className="space-y-3">
                  {recentExpenses.map((expense) => {
                    const paidByMember = familyMembers.find(
                      (m) => m.user_id === expense.paid_by,
                    );
                    return (
                      <div
                        key={expense.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{expense.description}</p>
                          <p className="text-sm text-gray-600">
                            Paid by{" "}
                            {paidByMember?.display_name ||
                              paidByMember?.email.split("@")[0] ||
                              "Unknown"}{" "}
                            •{format(new Date(expense.expense_date), "MMM dd")}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            ₹{expense.amount.toLocaleString()}
                          </p>
                          <Badge
                            variant={
                              expense.is_approved ? "secondary" : "outline"
                            }
                          >
                            {expense.is_approved ? "Approved" : "Pending"}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No recent family activity
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budgets">
          <FamilyBudgetPage user={user} />
        </TabsContent>

        <TabsContent value="goals">
          <FamilyGoalsPage user={user} />
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Family Expenses</h3>
            {canUserPerformAction("add_family_expenses") && (
              <Button
                onClick={() => setShowAddExpense(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Expense
              </Button>
            )}
          </div>

          <FamilyExpensesList
            expenses={filteredData.expenses}
            familyMembers={familyMembers}
            canApprove={canUserPerformAction("manage_members")}
            canSettle={true}
          />
        </TabsContent>

        <TabsContent value="transactions">
          <FamilyTransactionsPage user={user} />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      {showSettings && (
        <FamilySettings open={showSettings} onOpenChange={setShowSettings} />
      )}

      {showAddBudget && (
        <AddSharedBudgetDialog
          open={showAddBudget}
          onOpenChange={setShowAddBudget}
        />
      )}

      {showAddGoal && (
        <AddSharedGoalDialog open={showAddGoal} onOpenChange={setShowAddGoal} />
      )}

      {showAddExpense && (
        <AddFamilyExpenseDialog
          open={showAddExpense}
          onOpenChange={setShowAddExpense}
        />
      )}
    </div>
  );
};

export default FamilyDashboard;
