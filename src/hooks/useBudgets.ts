import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  Budget,
  BudgetAlert,
  BudgetProgress,
  CreateBudgetData,
} from "@/types/budget";
import { Expense } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

export const useBudgets = (user: User | null, expenses: Expense[] = []) => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [budgetAlerts, setBudgetAlerts] = useState<BudgetAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchBudgets = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBudgets(data || []);
    } catch (error) {
      console.error("Error fetching budgets:", error);
      toast({
        title: "Error",
        description: "Failed to fetch budgets",
        variant: "destructive",
      });
    }
  };

  const fetchBudgetAlerts = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("budget_alerts")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_read", false)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBudgetAlerts(data || []);
    } catch (error) {
      console.error("Error fetching budget alerts:", error);
    }
  };

  const calculateBudgetProgress = (): BudgetProgress[] => {
    return budgets.map((budget) => {
      const currentDate = new Date();
      const startDate = new Date(budget.start_date);
      const endDate = new Date(budget.end_date);

      // Only calculate for active budget periods
      if (currentDate < startDate || currentDate > endDate) {
        return {
          budget,
          spent: 0,
          remaining: budget.amount,
          percentage: 0,
          status: "safe" as const,
        };
      }

      let spent = 0;

      if (budget.budget_type === "total") {
        // Calculate total spending in the period
        spent = expenses
          .filter((expense) => {
            const expenseDate = new Date(expense.date);
            return (
              expense.type === "debit" &&
              expenseDate >= startDate &&
              expenseDate <= endDate
            );
          })
          .reduce((sum, expense) => sum + expense.amount, 0);
      } else if (budget.budget_type === "category" && budget.category_id) {
        // Calculate category-specific spending
        spent = expenses
          .filter((expense) => {
            const expenseDate = new Date(expense.date);
            return (
              expense.type === "debit" &&
              expense.category.id === budget.category_id &&
              expenseDate >= startDate &&
              expenseDate <= endDate
            );
          })
          .reduce((sum, expense) => sum + expense.amount, 0);
      }

      const remaining = Math.max(0, budget.amount - spent);
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      let status: "safe" | "warning" | "danger" | "exceeded" = "safe";
      if (percentage >= 100) {
        status = "exceeded";
      } else if (percentage >= 90) {
        status = "danger";
      } else if (percentage >= 80) {
        status = "warning";
      }

      return {
        budget,
        spent,
        remaining,
        percentage,
        status,
      };
    });
  };

  const createBudget = async (budgetData: CreateBudgetData) => {
    if (!user) return;

    try {
      let startDate: Date;
      let endDate: Date;

      if (budgetData.period === "monthly") {
        startDate = new Date();
        startDate.setDate(1); // First day of current month
        endDate = new Date(
          startDate.getFullYear(),
          startDate.getMonth() + 1,
          0,
        ); // Last day of current month
      } else {
        // Weekly
        startDate = new Date();
        const dayOfWeek = startDate.getDay();
        startDate.setDate(startDate.getDate() - dayOfWeek); // Start of current week (Sunday)
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6); // End of current week (Saturday)
      }

      const { data, error } = await supabase
        .from("budgets")
        .insert({
          user_id: user.id,
          name: budgetData.name,
          budget_type: budgetData.budget_type,
          category_id: budgetData.category_id,
          amount: budgetData.amount,
          period: budgetData.period,
          start_date: startDate.toISOString().split("T")[0],
          end_date: endDate.toISOString().split("T")[0],
          alert_thresholds: budgetData.alert_thresholds || {
            80: true,
            90: true,
            100: true,
          },
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      setBudgets((prev) => [data, ...prev]);
      toast({
        title: "Budget Created",
        description: `Budget "${budgetData.name}" has been created successfully.`,
      });

      return data;
    } catch (error) {
      console.error("Error creating budget:", error);
      toast({
        title: "Error",
        description: "Failed to create budget",
        variant: "destructive",
      });
    }
  };

  const updateBudget = async (budgetId: string, updates: Partial<Budget>) => {
    try {
      const { data, error } = await supabase
        .from("budgets")
        .update(updates)
        .eq("id", budgetId)
        .eq("user_id", user?.id)
        .select()
        .single();

      if (error) throw error;

      setBudgets((prev) =>
        prev.map((budget) =>
          budget.id === budgetId ? { ...budget, ...data } : budget,
        ),
      );

      toast({
        title: "Budget Updated",
        description: "Budget has been updated successfully.",
      });
    } catch (error) {
      console.error("Error updating budget:", error);
      toast({
        title: "Error",
        description: "Failed to update budget",
        variant: "destructive",
      });
    }
  };

  const deleteBudget = async (budgetId: string) => {
    try {
      const { error } = await supabase
        .from("budgets")
        .update({ is_active: false })
        .eq("id", budgetId)
        .eq("user_id", user?.id);

      if (error) throw error;

      setBudgets((prev) => prev.filter((budget) => budget.id !== budgetId));
      toast({
        title: "Budget Deleted",
        description: "Budget has been deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting budget:", error);
      toast({
        title: "Error",
        description: "Failed to delete budget",
        variant: "destructive",
      });
    }
  };

  const markAlertAsRead = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from("budget_alerts")
        .update({ is_read: true })
        .eq("id", alertId)
        .eq("user_id", user?.id);

      if (error) throw error;

      setBudgetAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
    } catch (error) {
      console.error("Error marking alert as read:", error);
    }
  };

  const checkAndCreateAlerts = async () => {
    if (!user) return;

    const budgetProgress = calculateBudgetProgress();

    for (const progress of budgetProgress) {
      const { budget, percentage, spent } = progress;

      // Check if we need to create alerts
      const thresholds = [
        { key: "80", value: 80 },
        { key: "90", value: 90 },
        { key: "100", value: 100 },
      ];

      for (const threshold of thresholds) {
        if (
          percentage >= threshold.value &&
          budget.alert_thresholds[
            threshold.key as keyof typeof budget.alert_thresholds
          ]
        ) {
          // Check if alert already exists for this threshold
          const existingAlert = budgetAlerts.find(
            (alert) =>
              alert.budget_id === budget.id &&
              alert.threshold_percentage === threshold.value,
          );

          if (!existingAlert) {
            try {
              await supabase.from("budget_alerts").insert({
                budget_id: budget.id,
                user_id: user.id,
                threshold_percentage: threshold.value,
                amount_spent: spent,
                budget_amount: budget.amount,
              });
            } catch (error) {
              console.error("Error creating budget alert:", error);
            }
          }
        }
      }
    }
  };

  useEffect(() => {
    if (user) {
      setLoading(true);
      Promise.all([fetchBudgets(), fetchBudgetAlerts()]).finally(() => {
        setLoading(false);
      });
    }
  }, [user]);

  useEffect(() => {
    // Check for alerts whenever expenses or budgets change
    if (budgets.length > 0 && expenses.length > 0) {
      checkAndCreateAlerts();
    }
  }, [budgets, expenses]);

  return {
    budgets,
    budgetAlerts,
    budgetProgress: calculateBudgetProgress(),
    loading,
    createBudget,
    updateBudget,
    deleteBudget,
    markAlertAsRead,
    refreshBudgets: fetchBudgets,
  };
};
