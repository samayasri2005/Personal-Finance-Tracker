import { useState } from "react";
import EditBalanceDialog from "./EditBalanceDialog";
import ExportDialog from "./ExportDialog";
import OverviewCards from "./OverviewCards";
import CollapsibleIncomeSourcesCard from "./CollapsibleIncomeSourcesCard";
import EnhancedIncomeSourcesCard from "./EnhancedIncomeSourcesCard";
import EmiDueNotification from "./EmiDueNotification";
import DashboardHeader from "./DashboardHeader";
import MoneyCircleDueCards from "./MoneyCircleDueCards";
import RecentActivityCard from "./RecentActivityCard";
import BudgetOverviewWidget from "./BudgetOverviewWidget";
import DashboardNotificationSummary from "./DashboardNotificationSummary";
import { useBudgets } from "@/hooks/useBudgets";
import {
  UserBalance,
  Goal,
  Expense,
  LendingTransaction,
  MoneySource,
  Loan,
  LoanTransaction,
  Category,
} from "@/types/financial";
import { User } from "@supabase/supabase-js";

interface EnhancedOverviewPageProps {
  balance: UserBalance | null;
  goals: Goal[];
  expenses: Expense[];
  lendingTransactions: LendingTransaction[];
  moneySources: MoneySource[];
  loans: Loan[];
  loanTransactions: LoanTransaction[];
  user: User | null;
  categories: Category[];
  onUpdateBalance: (amount: number) => Promise<void>;
  onExportData: (
    range: string,
    format: string,
    startDate?: Date,
    endDate?: Date,
  ) => void;
  onNavigateToPage: (
    page: "goals" | "expenses" | "lending" | "loans" | "money-settings",
  ) => void;
  onAddMoneySource: (
    source: Omit<MoneySource, "id" | "userId" | "createdAt" | "updatedAt">,
  ) => Promise<void>;
  onUpdateMoneySource: (
    id: string,
    source: Partial<MoneySource>,
  ) => Promise<void>;
  onDeleteMoneySource: (id: string) => Promise<void>;
  onRefreshBalance: () => Promise<void>;
  onMarkEmiPaid?: (loanId: string, emiAmount: number) => Promise<void>;
}

const EnhancedOverviewPage = ({
  balance,
  goals,
  expenses,
  lendingTransactions,
  moneySources,
  loans,
  loanTransactions,
  user,
  categories,
  onUpdateBalance,
  onExportData,
  onNavigateToPage,
  onAddMoneySource,
  onUpdateMoneySource,
  onDeleteMoneySource,
  onRefreshBalance,
  onMarkEmiPaid,
}: EnhancedOverviewPageProps) => {
  const [isEditBalanceOpen, setIsEditBalanceOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isManageSourcesOpen, setIsManageSourcesOpen] = useState(false);

  // Budget data
  const { budgetProgress } = useBudgets(user, expenses);
  const [filteredSourceId, setFilteredSourceId] = useState<string | null>(null);

  // Calculate unified balance
  const unifiedBalance = {
    currentBalance: balance?.currentBalance || 0,
    totalIncome: expenses
      .filter((e) => e.type === "credit")
      .reduce((sum, e) => sum + e.amount, 0),
    totalExpenses: expenses
      .filter((e) => e.type === "debit")
      .reduce((sum, e) => sum + e.amount, 0),
    availableBalance: balance?.currentBalance || 0,
    savingsProgress: goals.reduce((sum, g) => sum + g.savedAmount, 0),
    expensesThisMonth: expenses
      .filter((e) => {
        const expenseDate = new Date(e.date);
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        return (
          expenseDate.getMonth() === currentMonth &&
          expenseDate.getFullYear() === currentYear &&
          e.type === "debit"
        );
      })
      .reduce((sum, e) => sum + e.amount, 0),
    moneyCircleBalance: lendingTransactions
      .filter((t) => t.status === "pending")
      .reduce(
        (sum, t) => sum + (t.type === "received" ? t.amount : -t.amount),
        0,
      ),
  };

  // Get filtered expenses based on selected source
  const displayedExpenses = filteredSourceId
    ? expenses.filter((expense) => expense.sourceId === filteredSourceId)
    : expenses;

  // Recent activity (last 5 transactions)
  const recentActivity = displayedExpenses.slice(0, 5).map((expense) => ({
    id: expense.id,
    type: expense.type,
    description: expense.description,
    amount: expense.amount,
    date: expense.date,
    category: expense.category.name,
    icon: expense.category.icon,
  }));

  // Today's due payments from lending (Money Circle Dues)
  const today = new Date().toISOString().slice(0, 10);
  const todaysDuePayments = lendingTransactions.filter(
    (t) => t.status === "pending" && t.type === "given" && t.dueDate === today,
  );

  // Overdue payments
  const overduePayments = lendingTransactions.filter((t) => {
    if (t.status !== "pending" || t.type !== "given" || !t.dueDate)
      return false;
    return t.dueDate < today;
  });

  // Upcoming due payments (next 3 days)
  const upcomingPayments = lendingTransactions.filter((t) => {
    if (t.status !== "pending" || t.type !== "given" || !t.dueDate)
      return false;
    const dueDate = new Date(t.dueDate);
    const todayDate = new Date(today);
    const diffTime = dueDate.getTime() - todayDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 3;
  });

  const handleExport = (
    range: string,
    format: string,
    startDate?: Date,
    endDate?: Date,
  ) => {
    onExportData(range, format, startDate, endDate);
  };

  const handleFilterBySource = (sourceId: string | null) => {
    setFilteredSourceId(sourceId);
  };

  // Generate dashboard notifications from various data sources
  const generateDashboardNotifications = () => {
    const notifications: any[] = [];
    const today = new Date();
    const threeDaysFromNow = new Date(
      today.getTime() + 3 * 24 * 60 * 60 * 1000,
    );

    // EMI due notifications
    loans.forEach((loan) => {
      if (loan.emi_amount && loan.next_emi_date) {
        const emiDate = new Date(loan.next_emi_date);
        const daysUntilDue = Math.ceil(
          (emiDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (daysUntilDue <= 3 && daysUntilDue >= 0) {
          notifications.push({
            id: `emi-${loan.id}`,
            type: "emi_due" as const,
            title: `EMI Due: ${loan.bank_name}`,
            description: `Monthly payment for ${loan.loan_type}`,
            amount: loan.emi_amount,
            dueDate: loan.next_emi_date,
            priority:
              daysUntilDue === 0
                ? "high"
                : daysUntilDue <= 1
                  ? "medium"
                  : "low",
            actionLabel: "Mark as Paid",
            onAction: onMarkEmiPaid
              ? () => onMarkEmiPaid(loan.id, loan.emi_amount)
              : undefined,
          });
        }
      }
    });

    // Lending transaction due notifications
    lendingTransactions.forEach((transaction) => {
      if (transaction.status === "pending" && transaction.dueDate) {
        const dueDate = new Date(transaction.dueDate);
        const daysUntilDue = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (daysUntilDue <= 3) {
          notifications.push({
            id: `lending-${transaction.id}`,
            type: "payment_reminder" as const,
            title: `${transaction.type === "lent" ? "Payment Due" : "Repayment Due"}`,
            description: `${transaction.type === "lent" ? "From" : "To"} ${transaction.person}`,
            amount: transaction.amount,
            dueDate: transaction.dueDate,
            priority: daysUntilDue <= 0 ? "high" : "medium",
          });
        }
      }
    });

    // Budget warnings
    budgetProgress.forEach((progress) => {
      if (progress.status === "exceeded" || progress.status === "danger") {
        notifications.push({
          id: `budget-${progress.budget.id}`,
          type: "budget_warning" as const,
          title: `Budget Alert: ${progress.budget.name}`,
          description: `${progress.percentageUsed.toFixed(0)}% of budget used`,
          amount: progress.spent,
          priority: progress.status === "exceeded" ? "high" : "medium",
        });
      }
    });

    // Goal milestones (achievements)
    goals.forEach((goal) => {
      const progress = (goal.savedAmount / goal.targetAmount) * 100;
      if (progress >= 100) {
        notifications.push({
          id: `goal-${goal.id}`,
          type: "goal_milestone" as const,
          title: `Goal Achieved: ${goal.name}`,
          description: "Congratulations on reaching your savings goal!",
          amount: goal.targetAmount,
          priority: "low" as const,
        });
      } else if (progress >= 75 && progress < 100) {
        notifications.push({
          id: `goal-milestone-${goal.id}`,
          type: "goal_milestone" as const,
          title: `Almost There: ${goal.name}`,
          description: `${progress.toFixed(0)}% complete - you're doing great!`,
          amount: goal.targetAmount,
          priority: "low" as const,
        });
      }
    });

    // Sort by priority and due date
    return notifications.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (a.priority !== b.priority) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return 0;
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <DashboardHeader
        filteredSourceId={filteredSourceId}
        moneySources={moneySources}
        onRefreshBalance={onRefreshBalance}
        onEditBalance={() => setIsEditBalanceOpen(true)}
        onExport={() => setIsExportOpen(true)}
        onClearFilter={() => setFilteredSourceId(null)}
        onNavigateToMoneySettings={() => onNavigateToPage("money-settings")}
      />

      {/* Overview Cards */}
      <OverviewCards
        balance={unifiedBalance}
        goals={goals}
        loans={loans}
        loanTransactions={loanTransactions}
      />

      {/* Budget Overview Widget - Limited width */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BudgetOverviewWidget
            budgetProgress={budgetProgress}
            onNavigateToBudgets={() => onNavigateToPage("budgets")}
          />
        </div>
        <div className="lg:col-span-1">
          {/* Enhanced Income Sources moved here for better layout */}
          <CollapsibleIncomeSourcesCard
            moneySources={moneySources}
            onManageSources={() => setIsManageSourcesOpen(true)}
          />
        </div>
      </div>

      {/* EMI Due Today Notification */}
      {onMarkEmiPaid && (
        <EmiDueNotification loans={loans} onMarkEmiPaid={onMarkEmiPaid} />
      )}

      {/* Money Circle Dues & Notifications - Side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MoneyCircleDueCards
          todaysDuePayments={todaysDuePayments}
          overduePayments={overduePayments}
          upcomingPayments={upcomingPayments}
          onNavigateToPage={onNavigateToPage}
        />
        <DashboardNotificationSummary
          notifications={generateDashboardNotifications()}
          onViewAll={() => {
            /* This will open the notification center */
          }}
        />
      </div>

      {/* Recent Activity */}
      <RecentActivityCard
        recentActivity={recentActivity}
        filteredSourceId={filteredSourceId}
      />

      {/* Dialogs */}
      <EditBalanceDialog
        open={isEditBalanceOpen}
        onOpenChange={setIsEditBalanceOpen}
        balance={balance}
        onUpdateBalance={onUpdateBalance}
      />

      <ExportDialog
        open={isExportOpen}
        onOpenChange={setIsExportOpen}
        onExport={handleExport}
      />

      <EnhancedIncomeSourcesCard
        open={isManageSourcesOpen}
        onOpenChange={setIsManageSourcesOpen}
        moneySources={moneySources}
        expenses={expenses}
        onAddSource={onAddMoneySource}
        onUpdateSource={onUpdateMoneySource}
        onDeleteSource={onDeleteMoneySource}
        onFilterBySource={handleFilterBySource}
      />
    </div>
  );
};

export default EnhancedOverviewPage;
