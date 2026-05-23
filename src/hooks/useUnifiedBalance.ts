import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import { logError, getErrorMessage } from "@/utils/errorLogger";

export interface UnifiedBalance {
  currentBalance: number;
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  savingsProgress: number;
  expensesThisMonth: number;
  moneyCircleBalance: number;
}

export const useUnifiedBalance = (user: User | null) => {
  const [balance, setBalance] = useState<UnifiedBalance>({
    currentBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    savingsProgress: 0,
    expensesThisMonth: 0,
    moneyCircleBalance: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const calculateUnifiedBalance = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Get money sources total
      const { data: moneySources, error: sourcesError } = await supabase
        .from("money_sources")
        .select("current_balance, include_in_total")
        .eq("user_id", user.id);

      if (sourcesError) throw sourcesError;

      // Get all transactions
      const { data: expenses, error: expensesError } = await supabase
        .from("expenses")
        .select("amount, type, date")
        .eq("user_id", user.id);

      if (expensesError) throw expensesError;

      // Get savings goals
      const { data: savingsGoals, error: savingsError } = await supabase
        .from("savings_goals")
        .select("saved_amount, target_amount")
        .eq("user_id", user.id);

      if (savingsError) throw savingsError;

      // Get money circle transactions
      const { data: lendingGiven, error: lendingGivenError } = await supabase
        .from("lending_transactions")
        .select("amount")
        .eq("user_id", user.id)
        .eq("type", "given")
        .eq("status", "pending");

      if (lendingGivenError) throw lendingGivenError;

      const { data: lendingReceived, error: lendingReceivedError } =
        await supabase
          .from("lending_transactions")
          .select("amount")
          .eq("user_id", user.id)
          .eq("type", "received")
          .eq("status", "pending");

      if (lendingReceivedError) throw lendingReceivedError;

      // Calculate money sources balance
      const moneySourcesBalance = (moneySources || [])
        .filter((source) => source.include_in_total)
        .reduce((sum, source) => sum + Number(source.current_balance || 0), 0);

      // Calculate income and expenses
      const totalIncome = (expenses || [])
        .filter((exp) => exp.type === "credit")
        .reduce((sum, exp) => sum + Number(exp.amount), 0);

      const totalExpenses = (expenses || [])
        .filter((exp) => exp.type === "debit")
        .reduce((sum, exp) => sum + Number(exp.amount), 0);

      // Calculate this month's expenses
      const currentMonth = new Date().toISOString().slice(0, 7);
      const expensesThisMonth = (expenses || [])
        .filter(
          (exp) => exp.type === "debit" && exp.date.startsWith(currentMonth),
        )
        .reduce((sum, exp) => sum + Number(exp.amount), 0);

      // Calculate savings progress
      const savingsProgress = (savingsGoals || []).reduce(
        (sum, goal) => sum + Number(goal.saved_amount || 0),
        0,
      );

      // Calculate money circle balance
      const totalLendingGiven = (lendingGiven || []).reduce(
        (sum, t) => sum + Number(t.amount),
        0,
      );
      const totalLendingReceived = (lendingReceived || []).reduce(
        (sum, t) => sum + Number(t.amount),
        0,
      );
      const moneyCircleBalance = totalLendingReceived - totalLendingGiven;

      // Current balance = money sources + net income - savings
      const currentBalance = moneySourcesBalance + totalIncome - totalExpenses;

      // Available balance = current balance - pending lending given
      const availableBalance = currentBalance - totalLendingGiven;

      setBalance({
        currentBalance,
        totalIncome,
        totalExpenses,
        availableBalance,
        savingsProgress,
        expensesThisMonth,
        moneyCircleBalance,
      });
    } catch (error: any) {
      const errorMessage = logError(error, {
        context: "Unified Balance Calculation",
        silent: false,
      });

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshBalance = async () => {
    await calculateUnifiedBalance();
  };

  useEffect(() => {
    calculateUnifiedBalance();
  }, [user]);

  return {
    balance,
    loading,
    refreshBalance,
  };
};
