
import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";

export const useMoneyCircleBalance = (user: User | null) => {
  const [initialBalance, setInitialBalance] = useState(0);
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const STORAGE_KEY = 'money_circle_initial_balance';
  const SOURCE_STORAGE_KEY = 'money_circle_source_id';

  useEffect(() => {
    if (user) {
      console.log('Loading Money Circle balance for user:', user.id);
      // Load from localStorage for now (can be upgraded to Supabase later)
      const userKey = `${STORAGE_KEY}_${user.id}`;
      const sourceKey = `${SOURCE_STORAGE_KEY}_${user.id}`;
      const savedBalance = localStorage.getItem(userKey);
      const savedSourceId = localStorage.getItem(sourceKey);
      
      console.log('Saved balance from localStorage:', savedBalance);
      console.log('Saved source ID from localStorage:', savedSourceId);
      
      if (savedBalance && !isNaN(parseFloat(savedBalance))) {
        const balance = parseFloat(savedBalance);
        console.log('Setting initial balance to:', balance);
        setInitialBalance(balance);
      }
      if (savedSourceId) {
        console.log('Setting selected source ID to:', savedSourceId);
        setSelectedSourceId(savedSourceId);
      }
    }
    setLoading(false);
  }, [user]);

  const updateInitialBalance = (newBalance: number, sourceId?: string) => {
    if (!user) {
      console.warn('Cannot update balance: no user');
      return;
    }
    
    console.log('Updating initial balance:', newBalance, 'Source ID:', sourceId);
    
    setInitialBalance(newBalance);
    if (sourceId !== undefined) {
      setSelectedSourceId(sourceId);
    }
    
    // Save to localStorage immediately
    const userKey = `${STORAGE_KEY}_${user.id}`;
    const sourceKey = `${SOURCE_STORAGE_KEY}_${user.id}`;
    
    try {
      localStorage.setItem(userKey, newBalance.toString());
      localStorage.setItem(sourceKey, sourceId || "");
      console.log('Successfully saved to localStorage:', {
        balance: newBalance,
        sourceId: sourceId || ""
      });
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  };

  return {
    initialBalance,
    selectedSourceId,
    loading,
    updateInitialBalance
  };
};
