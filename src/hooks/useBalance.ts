
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";

export interface UserBalance {
  id: string;
  userId: string;
  currentBalance: number;
  initialBalance: number;
  createdAt: string;
  updatedAt: string;
}

export const useBalance = (user: User | null) => {
  const [balance, setBalance] = useState<UserBalance | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const calculateDynamicBalance = async () => {
    if (!user) return 0;

    try {
      // Get all credit transactions (income)
      const { data: creditTransactions, error: creditError } = await supabase
        .from('expenses')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'credit');

      if (creditError) throw creditError;

      // Get all debit transactions (expenses)
      const { data: debitTransactions, error: debitError } = await supabase
        .from('expenses')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'debit');

      if (debitError) throw debitError;

      // Get pending lending transactions where money was given
      const { data: lendingGiven, error: lendingError } = await supabase
        .from('lending_transactions')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'given')
        .eq('status', 'pending');

      if (lendingError) throw lendingError;

      // Calculate totals
      const totalCredits = creditTransactions?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      const totalDebits = debitTransactions?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      const totalLendingGiven = lendingGiven?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;

      return totalCredits - totalDebits - totalLendingGiven;
    } catch (error) {
      console.error('Error calculating balance:', error);
      return 0;
    }
  };

  const loadBalance = async () => {
    if (!user) {
      setBalance(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    try {
      // Calculate dynamic balance
      const dynamicBalance = await calculateDynamicBalance();
      
      // Get or create balance record
      let { data: existingBalance, error } = await supabase
        .from('user_balance')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!existingBalance) {
        // Create new balance record
        const { data: newBalance, error: insertError } = await supabase
          .from('user_balance')
          .insert({
            user_id: user.id,
            current_balance: dynamicBalance,
            initial_balance: 0
          })
          .select()
          .single();

        if (insertError) throw insertError;
        existingBalance = newBalance;
      } else {
        // Update existing balance with calculated value
        const { data: updatedBalance, error: updateError } = await supabase
          .from('user_balance')
          .update({ 
            current_balance: dynamicBalance,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingBalance.id)
          .select()
          .single();

        if (updateError) throw updateError;
        existingBalance = updatedBalance;
      }

      setBalance({
        id: existingBalance.id,
        userId: existingBalance.user_id,
        currentBalance: Number(existingBalance.current_balance),
        initialBalance: Number(existingBalance.initial_balance),
        createdAt: existingBalance.created_at,
        updatedAt: existingBalance.updated_at
      });
    } catch (error) {
      console.error('Error loading balance:', error);
      toast({
        title: "Error",
        description: "Failed to load balance. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const initializeBalance = async (amount: number) => {
    if (!user) return;

    const { error } = await supabase
      .from('user_balance')
      .insert({
        user_id: user.id,
        current_balance: amount,
        initial_balance: amount
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to initialize balance. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadBalance();
    toast({
      title: "Success",
      description: "Balance initialized successfully!",
    });
  };

  const updateBalance = async (amount: number) => {
    if (!user || !balance) return;

    const { error } = await supabase
      .from('user_balance')
      .update({ current_balance: amount })
      .eq('id', balance.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update balance. Please try again.",
        variant: "destructive",
      });
      return;
    }

    await loadBalance();
    toast({
      title: "Success",
      description: "Balance updated successfully!",
    });
  };

  const adjustBalance = async (amount: number, type: 'credit' | 'debit') => {
    // This is now handled automatically through the dynamic calculation
    // Just refresh the balance
    await loadBalance();
  };

  const refreshBalance = async () => {
    await loadBalance();
  };

  useEffect(() => {
    loadBalance();
  }, [user]);

  return {
    balance,
    loading,
    initializeBalance,
    updateBalance,
    adjustBalance,
    refreshBalance
  };
};
