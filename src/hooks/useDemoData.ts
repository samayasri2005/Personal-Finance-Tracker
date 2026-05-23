import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useDemoMode } from '@/contexts/DemoModeContext';
import { mockData } from '@/data/mockData';
import {
  Goal,
  Transaction,
  Expense,
  ExpenseCategory,
  ExpenseShortcut,
  ExternalTransaction,
  CategoryBudget,
  LendingTransaction,
  MoneySource,
} from '@/types/financial';
import { Budget, BudgetAlert, BudgetProgress, CreateBudgetData } from '@/types/budget';
import { UserBalance } from '@/hooks/useBalance';

// Demo version of useSupabaseData
export const useDemoSupabaseData = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      // Simulate loading delay
      setTimeout(() => setLoading(false), 500);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      goals: [],
      expenses: [],
      shortcuts: [],
      categories: [],
      externalTransactions: [],
      categoryBudgets: [],
      lendingTransactions: [],
      moneySources: [],
      loading: false,
      addGoal: async () => {},
      updateGoal: async () => {},
      deleteGoal: async () => {},
      addTransaction: async () => {},
      addExpense: async () => {},
      deleteExpense: async () => {},
      addShortcut: async () => {},
      editShortcut: async () => {},
      deleteShortcut: async () => {},
      reorderShortcuts: async () => {},
      markExternalTransactionAsReviewed: async () => {},
      addLending: async () => {},
      markLendingAsSettled: async () => {},
      updateLending: async () => {},
      deleteLending: async () => {},
      addMoneySource: async () => {},
      updateMoneySource: async () => {},
      deleteMoneySource: async () => {},
    };
  }

  // Transform mock data to match expected types
  const goals: Goal[] = mockData.savingsGoals.map(goal => ({
    id: goal.id,
    name: goal.name,
    targetAmount: goal.target_amount,
    savedAmount: goal.saved_amount,
    color: goal.color,
    icon: goal.icon,
    userId: goal.user_id,
    createdAt: goal.created_at,
    transactions: mockData.goalTransactions
      .filter(t => t.goal_id === goal.id)
      .map(t => ({
        id: t.id,
        goalId: t.goal_id,
        amount: t.amount,
        note: t.note || '',
        date: t.date,
        type: t.type as 'add' | 'withdraw'
      }))
  }));

  const expenses: Expense[] = mockData.expenses.map(expense => {
    const category = mockData.expenseCategories.find(c => c.id === expense.category_id);
    return {
      id: expense.id,
      amount: expense.amount,
      description: expense.description,
      category: {
        id: category?.id || '',
        name: category?.name || '',
        icon: category?.icon || '',
        color: category?.color || ''
      },
      date: expense.date,
      tags: expense.tags || [],
      isRecurring: false,
      type: expense.type as 'credit' | 'debit',
      sourceId: expense.source_id
    };
  });

  const shortcuts: ExpenseShortcut[] = mockData.expenseShortcuts.map(shortcut => {
    const category = mockData.expenseCategories.find(c => c.id === shortcut.category_id);
    return {
      id: shortcut.id,
      name: shortcut.name,
      amount: shortcut.amount,
      category: {
        id: category?.id || '',
        name: category?.name || '',
        icon: category?.icon || '',
        color: category?.color || ''
      },
      icon: shortcut.icon,
      position: shortcut.position,
      createdAt: shortcut.created_at,
      type: 'debit' as 'credit' | 'debit'
    };
  });

  const categories: ExpenseCategory[] = mockData.expenseCategories;

  const moneySources: MoneySource[] = mockData.moneySources.map(source => ({
    id: source.id,
    userId: source.user_id,
    name: source.name,
    type: source.type as 'bank_account' | 'credit_card' | 'digital_wallet' | 'cash' | 'investment',
    currentBalance: source.current_balance || 0,
    includeInTotal: source.include_in_total,
    icon: source.icon,
    color: source.color,
    createdAt: source.created_at,
    updatedAt: source.updated_at
  }));

  const lendingTransactions: LendingTransaction[] = [];
  const externalTransactions: ExternalTransaction[] = [];
  const categoryBudgets: CategoryBudget[] = [];

  return {
    goals,
    expenses,
    shortcuts,
    categories,
    externalTransactions,
    categoryBudgets,
    lendingTransactions,
    moneySources,
    loading,
    addGoal: async () => showReadOnlyMessage(),
    updateGoal: async () => showReadOnlyMessage(),
    deleteGoal: async () => showReadOnlyMessage(),
    addTransaction: async () => showReadOnlyMessage(),
    addExpense: async () => showReadOnlyMessage(),
    deleteExpense: async () => showReadOnlyMessage(),
    addShortcut: async () => showReadOnlyMessage(),
    editShortcut: async () => showReadOnlyMessage(),
    deleteShortcut: async () => showReadOnlyMessage(),
    reorderShortcuts: async () => showReadOnlyMessage(),
    markExternalTransactionAsReviewed: async () => showReadOnlyMessage(),
    addLending: async () => showReadOnlyMessage(),
    markLendingAsSettled: async () => showReadOnlyMessage(),
    updateLending: async () => showReadOnlyMessage(),
    deleteLending: async () => showReadOnlyMessage(),
    addMoneySource: async () => showReadOnlyMessage(),
    updateMoneySource: async () => showReadOnlyMessage(),
    deleteMoneySource: async () => showReadOnlyMessage(),
  };
};

// Demo version of useBalance
export const useDemoBalance = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => setLoading(false), 300);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Balance changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      balance: null,
      loading: false,
      initializeBalance: async () => {},
      updateBalance: async () => {},
      adjustBalance: async () => {},
      refreshBalance: async () => {}
    };
  }

  const balance: UserBalance = {
    id: mockData.userBalance.id,
    userId: mockData.userBalance.user_id,
    currentBalance: mockData.userBalance.current_balance,
    initialBalance: mockData.userBalance.initial_balance,
    createdAt: mockData.userBalance.created_at,
    updatedAt: mockData.userBalance.updated_at
  };

  return {
    balance,
    loading,
    initializeBalance: async () => showReadOnlyMessage(),
    updateBalance: async () => showReadOnlyMessage(),
    adjustBalance: async () => showReadOnlyMessage(),
    refreshBalance: async () => {}
  };
};

// Demo version of useBudgets
export const useDemoBudgets = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => setLoading(false), 400);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Budget changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      budgets: [],
      budgetAlerts: [],
      budgetProgress: [],
      loading: false,
      createBudget: async () => {},
      updateBudget: async () => {},
      deleteBudget: async () => {},
      markAlertAsRead: async () => {},
      refreshBudgets: async () => {}
    };
  }

  const budgets: Budget[] = mockData.budgets.map(budget => ({
    id: budget.id,
    user_id: budget.user_id,
    name: budget.name,
    budget_type: budget.budget_type,
    category_id: budget.category_id,
    amount: budget.amount,
    period: budget.period,
    start_date: budget.start_date,
    end_date: budget.end_date,
    is_active: budget.is_active,
    alert_thresholds: budget.alert_thresholds || { '80': true, '90': true, '100': true },
    created_at: budget.created_at,
    updated_at: budget.updated_at
  }));

  const budgetAlerts: BudgetAlert[] = [];

  // Calculate budget progress
  const budgetProgress: BudgetProgress[] = budgets.map(budget => {
    const currentDate = new Date();
    const startDate = new Date(budget.start_date);
    const endDate = new Date(budget.end_date);

    if (currentDate < startDate || currentDate > endDate) {
      return {
        budget,
        spent: 0,
        remaining: budget.amount,
        percentage: 0,
        status: 'safe' as const
      };
    }

    let spent = 0;
    const expenses = mockData.expenses;

    if (budget.budget_type === 'total') {
      spent = expenses
        .filter(expense => {
          const expenseDate = new Date(expense.date);
          return expense.type === 'expense' && expenseDate >= startDate && expenseDate <= endDate;
        })
        .reduce((sum, expense) => sum + expense.amount, 0);
    } else if (budget.budget_type === 'category' && budget.category_id) {
      spent = expenses
        .filter(expense => {
          const expenseDate = new Date(expense.date);
          return (
            expense.type === 'expense' &&
            expense.category_id === budget.category_id &&
            expenseDate >= startDate &&
            expenseDate <= endDate
          );
        })
        .reduce((sum, expense) => sum + expense.amount, 0);
    }

    const remaining = Math.max(0, budget.amount - spent);
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

    let status: 'safe' | 'warning' | 'danger' | 'exceeded' = 'safe';
    if (percentage >= 100) {
      status = 'exceeded';
    } else if (percentage >= 90) {
      status = 'danger';
    } else if (percentage >= 80) {
      status = 'warning';
    }

    return {
      budget,
      spent,
      remaining,
      percentage,
      status
    };
  });

  return {
    budgets,
    budgetAlerts,
    budgetProgress,
    loading,
    createBudget: async () => showReadOnlyMessage(),
    updateBudget: async () => showReadOnlyMessage(),
    deleteBudget: async () => showReadOnlyMessage(),
    markAlertAsRead: async () => showReadOnlyMessage(),
    refreshBudgets: async () => {}
  };
};

// Demo version of useLoansData
export const useDemoLoansData = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => setLoading(false), 350);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Loan changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      loans: [],
      loanTransactions: [],
      loading: false,
      addLoan: async () => {},
      updateLoan: async () => {},
      deleteLoan: async () => {},
      addLoanTransaction: async () => {},
      refreshLoans: async () => {}
    };
  }

  return {
    loans: mockData.loans,
    loanTransactions: mockData.loanTransactions,
    loading,
    addLoan: async () => showReadOnlyMessage(),
    updateLoan: async () => showReadOnlyMessage(),
    deleteLoan: async () => showReadOnlyMessage(),
    addLoanTransaction: async () => showReadOnlyMessage(),
    refreshLoans: async () => {}
  };
};

// Demo version of useMoneyCircleBalance
export const useDemoMoneyCircleBalance = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => setLoading(false), 300);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Money circle changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      balance: null,
      loading: false,
      updateBalance: async () => {},
      refreshBalance: async () => {}
    };
  }

  return {
    balance: mockData.moneyCircleBalance,
    loading,
    updateBalance: async () => showReadOnlyMessage(),
    refreshBalance: async () => {}
  };
};

// Demo version of useMoneyCircleTransactions
export const useDemoMoneyCircleTransactions = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => setLoading(false), 400);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Transaction changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      transactions: [],
      loading: false,
      addTransaction: async () => {},
      updateTransaction: async () => {},
      deleteTransaction: async () => {},
      markAsSettled: async () => {},
      refreshTransactions: async () => {}
    };
  }

  return {
    transactions: mockData.moneyCircleTransactions,
    loading,
    addTransaction: async () => showReadOnlyMessage(),
    updateTransaction: async () => showReadOnlyMessage(),
    deleteTransaction: async () => showReadOnlyMessage(),
    markAsSettled: async () => showReadOnlyMessage(),
    refreshTransactions: async () => {}
  };
};

// Demo version of useNotifications
export const useDemoNotifications = () => {
  const { isDemoMode } = useDemoMode();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => setLoading(false), 200);
    }
  }, [isDemoMode]);

  const showReadOnlyMessage = () => {
    toast({
      title: "Demo Mode",
      description: "This is a demo account. Notification changes cannot be saved.",
      variant: "default",
    });
  };

  if (!isDemoMode) {
    return {
      notifications: [],
      unreadCount: 0,
      loading: false,
      markAsRead: async () => {},
      markAllAsRead: async () => {},
      deleteNotification: async () => {},
      refreshNotifications: async () => {}
    };
  }

  const notifications = mockData.notifications;
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead: async () => showReadOnlyMessage(),
    markAllAsRead: async () => showReadOnlyMessage(),
    deleteNotification: async () => showReadOnlyMessage(),
    refreshNotifications: async () => {}
  };
};
