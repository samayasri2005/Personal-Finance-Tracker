import { useDemoMode } from '@/contexts/DemoModeContext';
import { useSupabaseData } from '@/hooks/useSupabaseData';
import { useBalance } from '@/hooks/useBalance';
import { useBudgets } from '@/hooks/useBudgets';
import { useLoansData } from '@/hooks/useLoansData';
import { useMoneyCircleBalance } from '@/hooks/useMoneyCircleBalance';
import { useMoneyCircleTransactions } from '@/hooks/useMoneyCircleTransactions';
import { useNotifications } from '@/hooks/useNotifications';
import {
  useDemoSupabaseData,
  useDemoBalance,
  useDemoBudgets,
  useDemoLoansData,
  useDemoMoneyCircleBalance,
  useDemoMoneyCircleTransactions,
  useDemoNotifications,
} from '@/hooks/useDemoData';
import { User } from '@supabase/supabase-js';

// Unified hook for Supabase data that switches between demo and real data
export const useUnifiedSupabaseData = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoSupabaseData();
  const realData = useSupabaseData(user);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for balance data
export const useUnifiedBalanceData = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoBalance();
  const realData = useBalance(user);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for budgets data
export const useUnifiedBudgetsData = (user: User | null, expenses: any[] = []) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoBudgets();
  const realData = useBudgets(user, expenses);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for loans data
export const useUnifiedLoansData = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoLoansData();
  const realData = useLoansData(user);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for money circle balance
export const useUnifiedMoneyCircleBalance = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoMoneyCircleBalance();
  const realData = useMoneyCircleBalance(user);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for money circle transactions
export const useUnifiedMoneyCircleTransactions = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoMoneyCircleTransactions();
  const realData = useMoneyCircleTransactions(user);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for notifications
export const useUnifiedNotifications = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();
  const demoData = useDemoNotifications();
  const realData = useNotifications(user);

  if (isDemoMode) {
    return demoData;
  }

  return realData;
};

// Unified hook for user state that returns demo user when in demo mode
export const useUnifiedUser = (user: User | null) => {
  const { isDemoMode, demoUser } = useDemoMode();

  if (isDemoMode) {
    return demoUser;
  }

  return user;
};
