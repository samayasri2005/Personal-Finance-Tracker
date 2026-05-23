import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { logError, getErrorMessage } from "@/utils/errorLogger";

export interface MoneyCircleTransaction {
  id: string;
  user_id: string;
  person_name: string;
  amount: number;
  transaction_type: "lent";
  transaction_date: string;
  due_date?: string;
  status: "active" | "settled";
  notes?: string;
  settled_date?: string;
  created_at: string;
  updated_at: string;
}

export const useMoneyCircleTransactions = (user: User | null) => {
  const [transactions, setTransactions] = useState<MoneyCircleTransaction[]>(
    [],
  );
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      console.log("Fetching money circle transactions for user:", user.id);
      const { data, error } = await supabase
        .from("money_circle_transactions")
        .select("*")
        .eq("user_id", user.id)
        .eq("transaction_type", "lent")
        .order("created_at", { ascending: false });

      if (error) {
        logError(error, { context: "Fetching Money Circle Transactions" });
        throw error;
      }

      console.log("Fetched money circle transactions:", data);
      // Cast the data to match our interface types
      setTransactions((data || []) as MoneyCircleTransaction[]);
    } catch (error: any) {
      logError(error, { context: "Money Circle Transactions Hook" });
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  const addTransaction = async (
    transactionData: Omit<
      MoneyCircleTransaction,
      "id" | "user_id" | "created_at" | "updated_at"
    >,
  ) => {
    if (!user) throw new Error("User not authenticated");

    console.log("Adding new money circle transaction:", transactionData);

    const { data, error } = await supabase
      .from("money_circle_transactions")
      .insert([
        {
          ...transactionData,
          user_id: user.id,
          transaction_type: "lent",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding money circle transaction:", error);
      throw error;
    }

    console.log("Successfully added money circle transaction:", data);
    await fetchTransactions(); // Refresh the list
    return data as MoneyCircleTransaction;
  };

  const updateTransaction = async (
    id: string,
    updates: Partial<MoneyCircleTransaction>,
  ) => {
    if (!user) throw new Error("User not authenticated");

    console.log("Updating money circle transaction:", id, updates);

    const { data, error } = await supabase
      .from("money_circle_transactions")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating money circle transaction:", error);
      throw error;
    }

    console.log("Successfully updated money circle transaction:", data);
    await fetchTransactions(); // Refresh the list
    return data as MoneyCircleTransaction;
  };

  const markAsSettled = async (id: string) => {
    return updateTransaction(id, {
      status: "settled",
      settled_date: new Date().toISOString().split("T")[0],
    });
  };

  const deleteTransaction = async (id: string) => {
    if (!user) throw new Error("User not authenticated");

    console.log("Deleting money circle transaction:", id);

    const { error } = await supabase
      .from("money_circle_transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting money circle transaction:", error);
      throw error;
    }

    console.log("Successfully deleted money circle transaction:", id);
    await fetchTransactions(); // Refresh the list
  };

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    markAsSettled,
    deleteTransaction,
    refreshTransactions: fetchTransactions,
  };
};
