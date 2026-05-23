import { useState, useEffect } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import ModeToggle from "@/components/UpdatedModeToggle";
import GoalsDashboard from "@/components/GoalsDashboard";
import ExpenseTracker from "@/components/ExpenseTracker";
import LoanTrackerPage from "@/components/LoanTrackerPage";
import EnhancedOverviewPage from "@/components/EnhancedOverviewPage";
import AuthPage from "@/components/AuthPage";
import EditGoalDialog from "@/components/EditGoalDialog";
import UndoSnackbar from "@/components/UndoSnackbar";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useLoansData } from "@/hooks/useLoansData";
import { useUnifiedBalance } from "@/hooks/useUnifiedBalance";
import { useToast } from "@/hooks/use-toast";
import { Goal, UndoAction } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";
import DueDateReminders from "@/components/DueDateReminders";
import MoneyCirclePage from "@/components/MoneyCirclePage";
import EmiDueNotification from "@/components/EmiDueNotification";
import NotificationCenter from "@/components/NotificationCenter";
import EmiNotificationCard from "@/components/EmiNotificationCard";
import MoneyCircleStatusSection from "@/components/MoneyCircleStatusSection";
import LoanStatusSection from "@/components/LoanStatusSection";
import BudgetManagement from "@/components/BudgetManagement";
import CreditCardManagement from "@/components/CreditCardManagement";
import MoneySettings from "@/components/MoneySettings";
import PolicyManager from "@/components/PolicyManager";
import EnhancedDashboardHeader from "@/components/EnhancedDashboardHeader";
import WorkingPolicySummaryCard from "@/components/WorkingPolicySummaryCard";
import Homepage from "@/components/Homepage";
import { useNotificationService } from "@/hooks/useNotificationService";
import { useDemoInit } from "@/hooks/useDemoInit";
import { useDemoMode } from "@/contexts/DemoModeContext";
import {
  useUnifiedSupabaseData,
  useUnifiedBalanceData,
  useUnifiedBudgetsData,
  useUnifiedLoansData,
  useUnifiedUser,
} from "@/hooks/useUnifiedData";

// Family Mode Components
import { FamilyProvider, useFamilyContext } from "@/contexts/FamilyContext";
import FamilyDashboard from "@/components/FamilyDashboard";
import FamilyOnboarding from "@/components/FamilyOnboarding";
import DatabaseStatusChecker from "@/components/DatabaseStatusChecker";
import ErrorBoundary from "@/components/ErrorBoundary";
import NetworkStatus from "@/components/NetworkStatus";
import SupabaseConnectionStatus from "@/components/SupabaseConnectionStatus";
import { setupGlobalErrorHandlers } from "@/utils/errorHandler";
import { generateExpensePDF } from "@/utils/optimizedPdfGenerator";

const FamilyIntegratedApp = () => {
  const [currentMode, setCurrentMode] = useState<
    | "overview"
    | "goals"
    | "expenses"
    | "lending"
    | "loans"
    | "policies"
    | "money-settings"
  >("overview");
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [isEditGoalOpen, setIsEditGoalOpen] = useState(false);
  const [undoAction, setUndoAction] = useState<UndoAction | null>(null);
  const [showUndo, setShowUndo] = useState(false);
  const [showFamilyOnboarding, setShowFamilyOnboarding] = useState(false);

  const { toast } = useToast();
  const { isDemoMode, setDemoMode } = useDemoMode();

  // Initialize demo user if needed
  useDemoInit();
  const isMobile = useIsMobile();

  // Use unified user that handles demo mode
  const unifiedUser = useUnifiedUser(user);

  // Family context
  const {
    currentMode: familyMode,
    currentFamily,
    loading: familyLoading,
  } = useFamilyContext();

  const {
    goals,
    expenses,
    shortcuts,
    categories,
    externalTransactions,
    categoryBudgets,
    lendingTransactions,
    moneySources,
    loading,
    addGoal,
    updateGoal,
    deleteGoal,
    addTransaction,
    addExpense,
    deleteExpense,
    addShortcut,
    editShortcut,
    deleteShortcut,
    reorderShortcuts,
    markExternalTransactionAsReviewed,
    addLending,
    markLendingAsSettled,
    updateLending,
    deleteLending,
    addMoneySource,
    updateMoneySource,
    deleteMoneySource,
  } = useUnifiedSupabaseData(user);

  const {
    loans,
    loanTransactions,
    loading: loansLoading,
    addLoan,
    addLoanTransaction,
    updateLoan,
    deleteLoan,
  } = useUnifiedLoansData(user);

  const {
    balance,
    loading: balanceLoading,
    refreshBalance,
  } = useUnifiedBalanceData(user);

  // Initialize notification service
  useNotificationService({
    user,
    lendingTransactions,
    loans,
  });

  useEffect(() => {
    // Handle demo mode
    if (isDemoMode) {
      setAuthLoading(false);
      return;
    }

    // Set up auth state listener for non-demo mode
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      if (!isDemoMode) {
        subscription.unsubscribe();
      }
    };
  }, [isDemoMode]);

  // Show family onboarding when user first accesses family features
  useEffect(() => {
    if (user && familyMode === "family" && !currentFamily && !familyLoading) {
      setShowFamilyOnboarding(true);
    } else {
      setShowFamilyOnboarding(false);
    }
  }, [user, familyMode, currentFamily, familyLoading]);

  // Handle family context errors gracefully
  const { error: familyError } = useFamilyContext();
  useEffect(() => {
    if (familyError && familyError.includes("relation")) {
      console.log(
        "Family tables not available - this is expected before running migrations",
      );
    }
  }, [familyError]);

  const handleSignOut = async () => {
    try {
      if (isDemoMode) {
        // Exit demo mode
        setDemoMode(false);
        toast({
          title: "Demo ended",
          description: "You've exited the demo mode.",
        });
      } else {
        // Regular Supabase sign out
        await supabase.auth.signOut();
        toast({
          title: "Signed out",
          description: "You've been signed out successfully.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsEditGoalOpen(true);
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this goal? This action cannot be undone.",
      )
    ) {
      await deleteGoal(goalId);
      await refreshBalance();
    }
  };

  const handleAddExpenseWithBalance = async (
    expense: Omit<import("@/types/financial").Expense, "id" | "date">,
  ) => {
    // Store undo action
    const undoData = {
      id: "temp-" + Date.now(),
      userId: user?.id || "",
      actionType: "expense_add",
      actionData: expense,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    };
    setUndoAction(undoData);
    setShowUndo(true);

    await addExpense(expense);
    // Refresh unified balance after transaction
    await refreshBalance();
  };

  const handleUndo = async () => {
    if (undoAction?.actionType === "expense_add") {
      // Find the most recent expense that matches and delete it
      const recentExpense = expenses.find(
        (exp) =>
          exp.description === undoAction.actionData.description &&
          exp.amount === undoAction.actionData.amount,
      );
      if (recentExpense) {
        await deleteExpense(recentExpense.id);
        await refreshBalance();
      }
    }
    setShowUndo(false);
    setUndoAction(null);
  };

  const handleExportData = (
    range: string,
    format: string,
    startDate?: Date,
    endDate?: Date,
  ) => {
    let filteredExpenses = expenses;

    // Filter by date range
    if (range !== "all") {
      const now = new Date();
      let filterStartDate: Date;

      switch (range) {
        case "last_7_days":
          filterStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "this_month":
          filterStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "last_3_months":
          filterStartDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
          break;
        case "this_year":
          filterStartDate = new Date(now.getFullYear(), 0, 1);
          break;
        case "custom":
          if (startDate && endDate) {
            filteredExpenses = expenses.filter((exp) => {
              const expDate = new Date(exp.date);
              return expDate >= startDate && expDate <= endDate;
            });
          }
          break;
        default:
          filterStartDate = new Date(0);
      }

      if (range !== "custom") {
        filteredExpenses = expenses.filter(
          (exp) => new Date(exp.date) >= filterStartDate,
        );
      }
    }

    // Calculate totals
    const totalIncome = filteredExpenses
      .filter((e) => e.type === "credit")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalExpenses = filteredExpenses
      .filter((e) => e.type === "debit")
      .reduce((sum, e) => sum + e.amount, 0);
    const netFlow = totalIncome - totalExpenses;

    // Category-wise breakdown
    const categoryBreakdown = categories
      .map((category) => {
        const categoryExpenses = filteredExpenses.filter(
          (e) => e.category.id === category.id,
        );
        const categoryTotal = categoryExpenses.reduce(
          (sum, e) => sum + e.amount,
          0,
        );
        return {
          category: category.name,
          total: categoryTotal,
          count: categoryExpenses.length,
        };
      })
      .filter((c) => c.total > 0);

    if (format === "csv") {
      // Create comprehensive CSV data
      const csvData = [
        ["Summary"],
        ["Total Income", totalIncome.toString()],
        ["Total Expenses", totalExpenses.toString()],
        ["Net Flow", netFlow.toString()],
        [""],
        ["Category Breakdown"],
        ["Category", "Total Amount", "Transaction Count"],
        ...categoryBreakdown.map((c) => [
          c.category,
          c.total.toString(),
          c.count.toString(),
        ]),
        [""],
        ["Detailed Transactions"],
        ["Type", "Date", "Description", "Category", "Amount", "Source", "Tags"],
        ...filteredExpenses.map((expense) => [
          expense.type,
          expense.date,
          expense.description,
          expense.category.name,
          expense.amount.toString(),
          moneySources.find((s) => s.id === expense.sourceId)?.name || "",
          expense.tags?.join("; ") || "",
        ]),
      ];

      const csvContent = csvData.map((row) => row.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `financial-data-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } else if (format === "pdf") {
      // Use beautiful PDF generator
      const dateRangeText =
        range === "all"
          ? "All Time"
          : range === "custom" && startDate && endDate
            ? `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`
            : range.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());

      const reportData = {
        totalIncome,
        totalExpenses,
        netFlow,
        categoryBreakdown,
        expenses: filteredExpenses,
        dateRange: dateRangeText,
        moneySources,
      };

      generateExpensePDF(reportData);
    }

    toast({
      title: "Data exported",
      description: `Your financial data has been exported as ${format.toUpperCase()}.`,
    });
  };

  const handleNavigateToPage = (
    page:
      | "goals"
      | "expenses"
      | "lending"
      | "loans"
      | "policies"
      | "money-settings",
  ) => {
    setCurrentMode(page);
  };

  const handleTransferMoney = async (
    fromSourceId: string,
    toSourceId: string,
    amount: number,
    note?: string,
  ) => {
    try {
      // Add debit transaction to source
      await addExpense({
        amount: amount,
        description:
          note ||
          `Transfer to ${moneySources.find((s) => s.id === toSourceId)?.name}`,
        category:
          categories.find((c) => c.name === "Transfer") || categories[0],
        type: "debit",
        sourceId: fromSourceId,
        tags: ["Transfer"],
      });

      // Add credit transaction to destination
      await addExpense({
        amount: amount,
        description:
          note ||
          `Transfer from ${moneySources.find((s) => s.id === fromSourceId)?.name}`,
        category:
          categories.find((c) => c.name === "Transfer") || categories[0],
        type: "credit",
        sourceId: toSourceId,
        tags: ["Transfer"],
      });

      toast({
        title: "Transfer successful",
        description: `₹${amount.toLocaleString()} transferred successfully.`,
      });
    } catch (error) {
      console.error("Transfer failed:", error);
      toast({
        title: "Transfer failed",
        description: "Failed to transfer money. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle goal transaction that requires goalId
  const handleGoalTransaction = async (
    goalId: string,
    transaction: Omit<import("@/types/financial").Transaction, "id" | "date">,
  ) => {
    await addTransaction(goalId, transaction);
  };

  // Handle generic transaction for quick add
  const handleGenericTransaction = async (transaction: any) => {
    // This would be for quick add transactions
    console.log("Generic transaction:", transaction);
  };

  // Convert UnifiedBalance to UserBalance format for compatibility
  const compatibleBalance = balance
    ? {
        id: "unified-balance",
        userId: user?.id || "",
        currentBalance: balance.currentBalance,
        initialBalance: 0, // UnifiedBalance doesn't have initialBalance
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    : null;

  // Get overdue and due soon lending transactions for dashboard
  const getDueLendingTransactions = () => {
    const today = new Date();
    return lendingTransactions.filter((transaction) => {
      if (transaction.status !== "pending" || !transaction.dueDate)
        return false;
      const dueDate = new Date(transaction.dueDate);
      const diffTime = dueDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 3; // Due within 3 days or overdue
    });
  };

  const handleMarkEmiPaid = async (loanId: string, emiAmount: number) => {
    try {
      // Create EMI payment transaction
      const emiTransaction = {
        loanId: loanId,
        type: "emi" as const,
        amount: emiAmount,
        principalPaid: 0, // This should be calculated based on loan terms
        interestPaid: 0, // This should be calculated based on loan terms
        remainingBalance: 0, // This should be calculated
        note: "EMI payment recorded automatically",
        transactionDate: new Date().toISOString().split("T")[0], // Add missing field
      };

      await addLoanTransaction(emiTransaction);
      await refreshBalance();

      toast({
        title: "EMI Payment Recorded",
        description: `EMI payment of ${emiAmount.toLocaleString()} has been recorded successfully.`,
      });
    } catch (error) {
      console.error("Error recording EMI payment:", error);
      toast({
        title: "Error",
        description: "Failed to record EMI payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show homepage if not authenticated and not in demo mode
  if (!isDemoMode && !user && !authLoading) {
    return <Homepage onGetStarted={() => window.location.reload()} />;
  }

  // Show loading if auth is still loading (but not in demo mode)
  if (!isDemoMode && (authLoading || familyLoading)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your financial dashboard...</p>
        </div>
      </div>
    );
  }

  // Show database status checker if family tables are missing
  const showDatabaseStatus =
    familyError &&
    (familyError.includes("relation") || familyError.includes("42P01"));

  // Show family onboarding if user is in family mode but not part of any family
  if (showFamilyOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
        <div className="container mx-auto px-4 py-8">
          {showDatabaseStatus && (
            <div className="mb-6">
              <DatabaseStatusChecker />
            </div>
          )}
          <FamilyOnboarding onComplete={() => setShowFamilyOnboarding(false)} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 ${isMobile ? "mobile-viewport-fix" : ""}`}
    >
      {/* Enhanced Header */}
      <EnhancedDashboardHeader
        user={user}
        currentMode={currentMode}
        onModeChange={setCurrentMode}
        filteredSourceId={null}
        moneySources={moneySources}
        loans={loans}
        onRefreshBalance={refreshBalance}
        onEditBalance={() => console.log("Edit balance")}
        onExport={handleExportData}
        onClearFilter={() => console.log("Clear filter")}
        onNavigateToMoneySettings={() => setCurrentMode("money-settings")}
        onMarkEmiPaid={handleMarkEmiPaid}
        onShowFamilyOnboarding={() => setShowFamilyOnboarding(true)}
        onSignOut={handleSignOut}
      />

      {/* Sign Out Button - Mobile */}
      {isMobile && (
        <div className="bg-white/90 border-b border-gray-200 px-4 py-2">
          <Button
            variant="outline"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2"
            size="sm"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      )}

      {/* Main Content - Improved mobile spacing */}
      <div
        className={`container mx-auto px-4 py-6 ${isMobile ? "px-3 py-4 pb-20" : ""}`}
      >
        {/* Network Status Indicator */}
        <NetworkStatus onRetry={() => window.location.reload()} />

        {/* Supabase Connection Status */}
        <SupabaseConnectionStatus />

        {/* Show database status if family tables are missing */}
        {showDatabaseStatus && (
          <div className="mb-6">
            <DatabaseStatusChecker />
          </div>
        )}

        {loading || balanceLoading || loansLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            {/* Render Family Dashboard when in family mode */}
            {familyMode === "family" && currentFamily ? (
              <FamilyDashboard user={user} />
            ) : (
              <>
                {/* Personal Mode - Only render when NOT in family mode */}
                {familyMode === "personal" && (
                  <>
                    {currentMode === "overview" && (
                      <div className="space-y-6">
                        {/* EMI Due Today Notification */}
                        <EmiNotificationCard
                          loans={loans}
                          onMarkEmiPaid={handleMarkEmiPaid}
                        />

                        {/* Financial Dashboard Title */}
                        <div className="text-center py-4">
                          <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Financial Dashboard
                          </h1>
                          <p className="text-gray-600">
                            Manage your finances, track expenses, and monitor
                            your financial goals
                          </p>
                        </div>

                        {/* Money Circle, Loan Status, and Policy Sections */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          <MoneyCircleStatusSection
                            user={user}
                            moneySources={moneySources}
                            onNavigateToMoneyCircle={() =>
                              setCurrentMode("lending")
                            }
                          />
                          <LoanStatusSection
                            loans={loans}
                            onNavigateToLoans={() => setCurrentMode("loans")}
                            onMarkEmiPaid={handleMarkEmiPaid}
                          />
                          <WorkingPolicySummaryCard
                            onNavigateToPolicies={() =>
                              setCurrentMode("policies")
                            }
                          />
                        </div>

                        <EnhancedOverviewPage
                          balance={compatibleBalance}
                          goals={goals}
                          expenses={expenses}
                          lendingTransactions={lendingTransactions}
                          moneySources={moneySources}
                          loans={loans}
                          loanTransactions={loanTransactions}
                          user={user}
                          categories={categories}
                          onUpdateBalance={async (amount) => {
                            console.log("Update balance:", amount);
                          }}
                          onExportData={handleExportData}
                          onNavigateToPage={handleNavigateToPage}
                          onAddMoneySource={addMoneySource}
                          onUpdateMoneySource={updateMoneySource}
                          onDeleteMoneySource={deleteMoneySource}
                          onRefreshBalance={refreshBalance}
                          onMarkEmiPaid={handleMarkEmiPaid}
                        />

                        {/* Due Date Reminders */}
                        {getDueLendingTransactions().length > 0 && (
                          <DueDateReminders
                            lendingTransactions={getDueLendingTransactions()}
                            onNavigateToLending={() =>
                              setCurrentMode("lending")
                            }
                          />
                        )}
                      </div>
                    )}

                    {currentMode === "goals" && (
                      <GoalsDashboard
                        goals={goals}
                        onAddGoal={addGoal}
                        onAddTransaction={handleGoalTransaction}
                        onEditGoal={handleEditGoal}
                        onDeleteGoal={handleDeleteGoal}
                      />
                    )}

                    {currentMode === "expenses" && (
                      <ExpenseTracker
                        expenses={expenses}
                        categories={categories}
                        shortcuts={shortcuts}
                        externalTransactions={externalTransactions}
                        categoryBudgets={categoryBudgets}
                        moneySources={moneySources}
                        user={user}
                        onAddExpense={handleAddExpenseWithBalance}
                        onDeleteExpense={deleteExpense}
                        onAddShortcut={addShortcut}
                        onEditShortcut={editShortcut}
                        onDeleteShortcut={deleteShortcut}
                        onReorderShortcuts={reorderShortcuts}
                        onMarkExternalTransactionAsReviewed={
                          markExternalTransactionAsReviewed
                        }
                        onNavigateToBudgets={() => setCurrentMode("budgets")}
                      />
                    )}

                    {currentMode === "lending" && (
                      <MoneyCirclePage
                        user={user}
                        moneySources={moneySources}
                      />
                    )}

                    {currentMode === "loans" && (
                      <LoanTrackerPage
                        loans={loans}
                        loanTransactions={loanTransactions}
                        moneySources={moneySources}
                        onAddLoan={addLoan}
                        onAddLoanTransaction={addLoanTransaction}
                        onUpdateLoan={updateLoan}
                        onDeleteLoan={deleteLoan}
                      />
                    )}

                    {currentMode === "policies" && <PolicyManager />}

                    {currentMode === "money-settings" && (
                      <MoneySettings
                        user={user}
                        expenses={expenses}
                        categories={categories}
                        moneySources={moneySources}
                        onAddMoneySource={addMoneySource}
                        onUpdateMoneySource={updateMoneySource}
                        onDeleteMoneySource={deleteMoneySource}
                        onBack={() => setCurrentMode("overview")}
                      />
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Edit Goal Dialog */}
      <EditGoalDialog
        open={isEditGoalOpen}
        onOpenChange={setIsEditGoalOpen}
        goal={editingGoal}
        onUpdateGoal={updateGoal}
      />

      {/* Undo Snackbar */}
      <UndoSnackbar
        show={showUndo}
        message={`${undoAction?.actionType === "expense_add" ? "Expense added" : "Action completed"}`}
        onUndo={handleUndo}
        onDismiss={() => setShowUndo(false)}
      />
    </div>
  );
};

// Main component that wraps everything with FamilyProvider
const FamilyIntegratedIndex = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Initialize global error handlers
  useEffect(() => {
    setupGlobalErrorHandlers();
  }, []);

  useEffect(() => {
    // Set up auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <FamilyProvider user={user}>
        <FamilyIntegratedApp />
      </FamilyProvider>
    </ErrorBoundary>
  );
};

export default FamilyIntegratedIndex;
