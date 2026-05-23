import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { executeSupabaseQuery } from "@/utils/supabaseUtils";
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
} from "@/types/financial";
import { useToast } from "@/hooks/use-toast";
import { User } from "@supabase/supabase-js";

export const useSupabaseData = (user: User | null) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [shortcuts, setShortcuts] = useState<ExpenseShortcut[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [externalTransactions, setExternalTransactions] = useState<
    ExternalTransaction[]
  >([]);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [lendingTransactions, setLendingTransactions] = useState<
    LendingTransaction[]
  >([]);
  const [moneySources, setMoneySources] = useState<MoneySource[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Load data when user is authenticated
  useEffect(() => {
    if (user) {
      loadAllData();
      setupRealtimeSubscriptions();
    } else {
      // Clear data when user signs out
      setGoals([]);
      setExpenses([]);
      setShortcuts([]);
      setCategories([]);
      setExternalTransactions([]);
      setCategoryBudgets([]);
      setLendingTransactions([]);
      setMoneySources([]);
      setLoading(false);
    }
  }, [user]);

  const setupRealtimeSubscriptions = () => {
    const expensesChannel = supabase
      .channel("expenses-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "expenses",
          filter: `user_id=eq.${user?.id}`,
        },
        () => {
          loadExpenses();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(expensesChannel);
    };
  };

  const loadAllData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      await Promise.all([
        loadCategories(),
        loadGoals(),
        loadExpenses(),
        loadShortcuts(),
        loadExternalTransactions(),
        loadCategoryBudgets(),
        loadLendingTransactions(),
        loadMoneySources(),
      ]);
    } catch (error: any) {
      console.error("Error loading data:", error);

      // Show appropriate error message based on error type
      const isNetworkError =
        error?.message?.includes("Failed to fetch") ||
        error?.message?.includes("Network connection error");

      toast({
        title: isNetworkError ? "Connection Error" : "Data Loading Error",
        description: isNetworkError
          ? "Unable to connect to the server. Please check your internet connection and try again."
          : "Failed to load your financial data. Please refresh the page or try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    const { data, error } = await executeSupabaseQuery(
      () => supabase.from("expense_categories").select("*").order("name"),
      { context: "Loading Expense Categories" },
    );

    if (error) {
      console.error("Error loading categories:", error);
      throw error;
    }

    setCategories(data || []);
  };

  const loadGoals = async () => {
    if (!user) return;

    const { data: goalsData, error: goalsError } = await supabase
      .from("savings_goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (goalsError) {
      console.error("Error loading goals:", goalsError);
      return;
    }

    // Load transactions for each goal
    const goalsWithTransactions = await Promise.all(
      (goalsData || []).map(async (goal) => {
        const { data: transactions, error: transError } = await supabase
          .from("goal_transactions")
          .select("*")
          .eq("goal_id", goal.id)
          .order("date", { ascending: false });

        if (transError) {
          console.error("Error loading transactions:", transError);
          return {
            id: goal.id,
            name: goal.name,
            targetAmount: Number(goal.target_amount),
            savedAmount: Number(goal.saved_amount),
            color: goal.color,
            icon: goal.icon,
            userId: goal.user_id,
            createdAt: goal.created_at,
            transactions: [],
          };
        }

        return {
          id: goal.id,
          name: goal.name,
          targetAmount: Number(goal.target_amount),
          savedAmount: Number(goal.saved_amount),
          color: goal.color,
          icon: goal.icon,
          userId: goal.user_id,
          createdAt: goal.created_at,
          transactions: (transactions || []).map((t) => ({
            id: t.id,
            goalId: t.goal_id,
            amount: Number(t.amount),
            note: t.note,
            date: t.date,
            type: t.type as "add" | "withdraw",
          })),
        };
      }),
    );

    setGoals(goalsWithTransactions);
  };

  const loadExpenses = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("expenses")
      .select(
        `
        *,
        expense_categories (
          id,
          name,
          icon,
          color
        )
      `,
      )
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      console.error("Error loading expenses:", error);
      return;
    }

    const mappedExpenses = (data || []).map((expense) => ({
      id: expense.id,
      amount: Number(expense.amount),
      description: expense.description,
      category: {
        id: expense.expense_categories.id,
        name: expense.expense_categories.name,
        icon: expense.expense_categories.icon,
        color: expense.expense_categories.color,
      },
      date: expense.date,
      tags: expense.tags || [],
      isRecurring: expense.is_recurring || false,
      type: expense.type as "credit" | "debit",
      sourceId: expense.source_id,
    }));

    setExpenses(mappedExpenses);
  };

  const loadShortcuts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("expense_shortcuts")
      .select(
        `
        *,
        expense_categories (
          id,
          name,
          icon,
          color
        )
      `,
      )
      .eq("user_id", user.id)
      .order("position");

    if (error) {
      console.error("Error loading shortcuts:", error);
      return;
    }

    const mappedShortcuts = (data || []).map((shortcut) => ({
      id: shortcut.id,
      name: shortcut.name,
      amount: Number(shortcut.amount),
      category: {
        id: shortcut.expense_categories.id,
        name: shortcut.expense_categories.name,
        icon: shortcut.expense_categories.icon,
        color: shortcut.expense_categories.color,
      },
      icon: shortcut.icon,
      position: shortcut.position,
      createdAt: shortcut.created_at,
      type: "debit" as "credit" | "debit", // Default shortcuts to debit for now
    }));

    setShortcuts(mappedShortcuts);
  };

  const loadExternalTransactions = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("external_transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading external transactions:", error);
      return;
    }

    const mappedTransactions = (data || []).map((transaction) => ({
      id: transaction.id,
      userId: transaction.user_id,
      amount: Number(transaction.amount),
      description: transaction.description,
      type: transaction.type as "credit" | "debit",
      categoryId: transaction.category_id,
      processed: transaction.processed,
      source: transaction.source || "api",
      reviewed: transaction.reviewed || false,
      createdAt: transaction.created_at,
    }));

    setExternalTransactions(mappedTransactions);
  };

  const loadCategoryBudgets = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("category_budgets")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading category budgets:", error);
      return;
    }

    const mappedBudgets = (data || []).map((budget) => ({
      id: budget.id,
      userId: budget.user_id,
      categoryId: budget.category_id,
      monthlyLimit: Number(budget.monthly_limit),
      currentMonthSpending: Number(budget.current_month_spending),
      monthYear: budget.month_year,
      createdAt: budget.created_at,
      updatedAt: budget.updated_at,
    }));

    setCategoryBudgets(mappedBudgets);
  };

  const markExternalTransactionAsReviewed = async (id: string) => {
    const { error } = await supabase
      .from("external_transactions")
      .update({ reviewed: true })
      .eq("id", id);

    if (error) {
      console.error("Error marking transaction as reviewed:", error);
      toast({
        title: "Error",
        description: "Failed to mark transaction as reviewed.",
        variant: "destructive",
      });
      return;
    }

    await loadExternalTransactions();
    toast({
      title: "Success",
      description: "Transaction marked as reviewed.",
    });
  };

  const loadLendingTransactions = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("lending_transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading lending transactions:", error);
      return;
    }

    const mappedTransactions = (data || []).map((transaction) => ({
      id: transaction.id,
      userId: transaction.user_id,
      personName: transaction.person_name,
      amount: Number(transaction.amount),
      type: transaction.type as "given" | "received",
      date:
        transaction.lending_date ||
        transaction.date ||
        new Date().toISOString().split("T")[0],
      note: transaction.note,
      status: (transaction.status || "pending") as "pending" | "settled",
      reminderEnabled: transaction.reminder_enabled || false,
      settledDate: transaction.settled_date,
      dueDate: transaction.due_date,
      createdAt: transaction.created_at,
      updatedAt: transaction.updated_at,
    }));

    setLendingTransactions(mappedTransactions);
  };

  const addLending = async (
    lendingData: Omit<
      LendingTransaction,
      "id" | "userId" | "createdAt" | "updatedAt"
    >,
  ) => {
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Validate required fields
    if (!lendingData.personName?.trim()) {
      throw new Error("Person name is required");
    }
    if (!lendingData.amount || lendingData.amount <= 0) {
      throw new Error("Amount must be greater than 0");
    }
    if (!lendingData.type) {
      throw new Error("Transaction type is required");
    }

    const { data, error } = await supabase
      .from("lending_transactions")
      .insert({
        user_id: user.id,
        person_name: lendingData.personName.trim(),
        amount: lendingData.amount,
        type: lendingData.type,
        lending_date:
          lendingData.date || new Date().toISOString().split("T")[0],
        due_date: lendingData.dueDate,
        note: lendingData.note,
        status: "pending",
        reminder_enabled: true,
      })
      .select();

    if (error) {
      console.error("Error adding lending transaction:", error.message);
      console.error("Error details:", error);

      const errorMessage = error.message || "Unknown database error";
      toast({
        title: "Error",
        description: `Failed to add lending entry: ${errorMessage}`,
        variant: "destructive",
      });
      throw error;
    }

    console.log("Successfully inserted lending transaction:", data);
    await loadLendingTransactions();
    toast({
      title: "Success",
      description: "Lending entry added successfully!",
    });
  };

  const markLendingAsSettled = async (id: string) => {
    const { error } = await supabase
      .from("lending_transactions")
      .update({
        status: "settled",
        settled_date: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Error marking lending as settled:", error);
      toast({
        title: "Error",
        description: "Failed to mark as settled. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadLendingTransactions();
    toast({
      title: "Success",
      description: "Transaction marked as settled!",
    });
  };

  const addGoal = async (
    goalData: Omit<Goal, "id" | "createdAt" | "transactions">,
  ) => {
    if (!user) return;

    const { data, error } = await supabase
      .from("savings_goals")
      .insert({
        user_id: user.id,
        name: goalData.name,
        target_amount: goalData.targetAmount,
        saved_amount: goalData.savedAmount,
        color: goalData.color,
        icon: goalData.icon,
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding goal:", error);
      toast({
        title: "Error",
        description: "Failed to add goal. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadGoals();
    toast({
      title: "Success",
      description: "Goal added successfully!",
    });
  };

  const updateGoal = async (id: string, goalData: Partial<Goal>) => {
    const { error } = await supabase
      .from("savings_goals")
      .update({
        name: goalData.name,
        target_amount: goalData.targetAmount,
        saved_amount: goalData.savedAmount,
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating goal:", error);
      toast({
        title: "Error",
        description: "Failed to update goal. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadGoals();
    toast({
      title: "Success",
      description: "Goal updated successfully!",
    });
  };

  const deleteGoal = async (id: string) => {
    // First delete all transactions for this goal
    await supabase.from("goal_transactions").delete().eq("goal_id", id);

    // Then delete the goal
    const { error } = await supabase
      .from("savings_goals")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting goal:", error);
      toast({
        title: "Error",
        description: "Failed to delete goal. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadGoals();
    toast({
      title: "Success",
      description: "Goal deleted successfully!",
    });
  };

  const addTransaction = async (
    goalId: string,
    transaction: Omit<Transaction, "id" | "date">,
  ) => {
    if (!user) return;

    const { error } = await supabase.from("goal_transactions").insert({
      goal_id: goalId,
      amount: transaction.amount,
      type: transaction.type,
      note: transaction.note,
    });

    if (error) {
      console.error("Error adding transaction:", error);
      toast({
        title: "Error",
        description: "Failed to add transaction. Please try again.",
        variant: "destructive",
      });
      return;
    }

    // Update the goal's saved amount
    const goal = goals.find((g) => g.id === goalId);
    if (goal) {
      const newSavedAmount = goal.savedAmount + transaction.amount;
      await supabase
        .from("savings_goals")
        .update({ saved_amount: newSavedAmount })
        .eq("id", goalId);
    }

    await loadGoals();
    toast({
      title: "Success",
      description: "Transaction added successfully!",
    });
  };

  const addExpense = async (expense: Omit<Expense, "id" | "date">) => {
    if (!user) return;

    const { error } = await supabase.from("expenses").insert({
      user_id: user.id,
      amount: expense.amount,
      description: expense.description,
      category_id: expense.category.id,
      tags: expense.tags || [],
      is_recurring: expense.isRecurring || false,
      type: expense.type,
      source_id: expense.sourceId,
    });

    if (error) {
      console.error("Error adding expense:", error);
      toast({
        title: "Error",
        description: "Failed to add expense. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadExpenses();
  };

  const deleteExpense = async (id: string) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);

    if (error) {
      console.error("Error deleting expense:", error);
      toast({
        title: "Error",
        description: "Failed to delete expense. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadExpenses();
    toast({
      title: "Success",
      description: "Expense deleted successfully!",
    });
  };

  const addShortcut = async (
    shortcutData: Omit<ExpenseShortcut, "id" | "createdAt">,
  ) => {
    if (!user) return;

    const { error } = await supabase.from("expense_shortcuts").insert({
      user_id: user.id,
      name: shortcutData.name,
      amount: shortcutData.amount,
      category_id: shortcutData.category.id,
      icon: shortcutData.icon,
      position: shortcutData.position,
    });

    if (error) {
      console.error("Error adding shortcut:", error);
      toast({
        title: "Error",
        description: "Failed to add shortcut. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadShortcuts();
    toast({
      title: "Success",
      description: "Shortcut added successfully!",
    });
  };

  const editShortcut = async (
    id: string,
    shortcutData: Omit<ExpenseShortcut, "id" | "createdAt">,
  ) => {
    const { error } = await supabase
      .from("expense_shortcuts")
      .update({
        name: shortcutData.name,
        amount: shortcutData.amount,
        category_id: shortcutData.category.id,
        icon: shortcutData.icon,
        position: shortcutData.position,
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating shortcut:", error);
      toast({
        title: "Error",
        description: "Failed to update shortcut. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadShortcuts();
    toast({
      title: "Success",
      description: "Shortcut updated successfully!",
    });
  };

  const deleteShortcut = async (id: string) => {
    const { error } = await supabase
      .from("expense_shortcuts")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting shortcut:", error);
      toast({
        title: "Error",
        description: "Failed to delete shortcut. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadShortcuts();
    toast({
      title: "Success",
      description: "Shortcut deleted successfully!",
    });
  };

  const reorderShortcuts = async (reorderedShortcuts: ExpenseShortcut[]) => {
    const updates = reorderedShortcuts.map((shortcut, index) => ({
      id: shortcut.id,
      position: index,
    }));

    for (const update of updates) {
      await supabase
        .from("expense_shortcuts")
        .update({ position: update.position })
        .eq("id", update.id);
    }

    await loadShortcuts();
  };

  const loadMoneySources = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("money_sources")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading money sources:", error);
      return;
    }

    const mappedSources = (data || []).map((source) => {
      // Map database types to interface types
      let mappedType:
        | "bank_account"
        | "credit_card"
        | "digital_wallet"
        | "cash"
        | "investment";
      switch (source.type) {
        case "bank":
          mappedType = "bank_account";
          break;
        case "other":
        case "savings":
          mappedType = "investment";
          break;
        default:
          mappedType = source.type as "digital_wallet" | "cash";
      }

      return {
        id: source.id,
        userId: source.user_id,
        name: source.name,
        type: mappedType,
        currentBalance: Number(source.current_balance),
        includeInTotal: source.include_in_total,
        icon: source.icon,
        color: source.color,
        createdAt: source.created_at,
        updatedAt: source.updated_at,
      };
    });

    setMoneySources(mappedSources);
  };

  const addMoneySource = async (
    sourceData: Omit<MoneySource, "id" | "userId" | "createdAt" | "updatedAt">,
  ) => {
    if (!user) return;

    const { error } = await supabase.from("money_sources").insert({
      user_id: user.id,
      name: sourceData.name,
      type: sourceData.type,
      current_balance: sourceData.currentBalance,
      include_in_total: sourceData.includeInTotal,
      icon: sourceData.icon,
      color: sourceData.color,
    });

    if (error) {
      console.error("Error adding money source:", error);
      toast({
        title: "Error",
        description: "Failed to add money source. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadMoneySources();
    toast({
      title: "Success",
      description: "Money source added successfully!",
    });
  };

  const updateMoneySource = async (
    id: string,
    sourceData: Partial<MoneySource>,
  ) => {
    const { error } = await supabase
      .from("money_sources")
      .update({
        name: sourceData.name,
        type: sourceData.type,
        current_balance: sourceData.currentBalance,
        include_in_total: sourceData.includeInTotal,
        icon: sourceData.icon,
        color: sourceData.color,
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating money source:", error);
      toast({
        title: "Error",
        description: "Failed to update money source. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadMoneySources();
    toast({
      title: "Success",
      description: "Money source updated successfully!",
    });
  };

  const deleteMoneySource = async (id: string) => {
    const { error } = await supabase
      .from("money_sources")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting money source:", error);
      toast({
        title: "Error",
        description: "Failed to delete money source. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadMoneySources();
    toast({
      title: "Success",
      description: "Money source deleted successfully!",
    });
  };

  const updateLending = async (
    id: string,
    lendingData: Partial<LendingTransaction>,
  ) => {
    const { error } = await supabase
      .from("lending_transactions")
      .update({
        person_name: lendingData.personName,
        amount: lendingData.amount,
        type: lendingData.type,
        date: lendingData.date,
        lending_date: lendingData.date,
        due_date: lendingData.dueDate,
        note: lendingData.note,
        status: lendingData.status,
        reminder_enabled: lendingData.reminderEnabled,
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating lending transaction:", error);
      toast({
        title: "Error",
        description: "Failed to update lending entry. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadLendingTransactions();
    toast({
      title: "Success",
      description: "Lending entry updated successfully!",
    });
  };

  const deleteLending = async (id: string) => {
    const { error } = await supabase
      .from("lending_transactions")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting lending transaction:", error);
      toast({
        title: "Error",
        description: "Failed to delete lending entry. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadLendingTransactions();
    toast({
      title: "Success",
      description: "Lending entry deleted successfully!",
    });
  };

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
  };
};
