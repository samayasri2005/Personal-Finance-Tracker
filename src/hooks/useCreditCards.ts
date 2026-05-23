import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CreditCard {
  id: string;
  user_id: string;
  name: string;
  credit_limit: number;
  current_balance: number;
  available_limit: number;
  billing_cycle_start: number;
  billing_cycle_end: number;
  payment_due_date: number;
  minimum_payment: number;
  interest_rate: number;
  last_statement_balance: number;
  last_payment_date: string | null;
  last_payment_amount: number | null;
  include_in_net_balance: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreditCardAlert {
  id: string;
  credit_card_id: string;
  user_id: string;
  alert_type:
    | "payment_due"
    | "high_utilization"
    | "limit_exceeded"
    | "unusual_activity";
  message: string;
  is_read: boolean;
  scheduled_for: string | null;
  created_at: string;
}

export interface CreditCardSummary {
  card: CreditCard;
  currentUtilization: number;
  availableCredit: number;
  nextPaymentDue: string;
  status: "good" | "warning" | "due_soon" | "overdue";
  daysUntilDue: number;
}

export const useCreditCards = (user: User | null) => {
  const [creditCards, setCreditCards] = useState<CreditCard[]>([]);
  const [alerts, setAlerts] = useState<CreditCardAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Load credit cards
  const loadCreditCards = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("credit_cards")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        // If table doesn't exist, return empty array
        if (error.code === "42P01") {
          console.log(
            "Credit cards table not found - this is expected before migration",
          );
          setCreditCards([]);
          setLoading(false);
          return;
        }
        throw error;
      }

      setCreditCards(data || []);
    } catch (error: any) {
      console.error("Error loading credit cards:", error);
      setCreditCards([]);
    } finally {
      setLoading(false);
    }
  };

  // Load alerts
  const loadAlerts = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("credit_card_alerts")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_read", false)
        .order("created_at", { ascending: false });

      if (error) {
        if (error.code === "42P01") {
          setAlerts([]);
          return;
        }
        throw error;
      }

      setAlerts(data || []);
    } catch (error: any) {
      console.error("Error loading credit card alerts:", error);
      setAlerts([]);
    }
  };

  useEffect(() => {
    loadCreditCards();
    loadAlerts();
  }, [user]);

  // Create credit card
  const createCreditCard = async (
    cardData: Omit<
      CreditCard,
      "id" | "user_id" | "available_limit" | "created_at" | "updated_at"
    >,
  ) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("credit_cards")
        .insert({
          ...cardData,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      setCreditCards((prev) => [data, ...prev]);

      toast({
        title: "Credit Card Added",
        description: `${cardData.name} has been added successfully.`,
      });

      return data;
    } catch (error: any) {
      console.error("Error creating credit card:", error);
      toast({
        title: "Error",
        description: "Failed to add credit card. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  // Update credit card
  const updateCreditCard = async (
    cardId: string,
    updates: Partial<CreditCard>,
  ) => {
    try {
      const { data, error } = await supabase
        .from("credit_cards")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", cardId)
        .select()
        .single();

      if (error) throw error;

      setCreditCards((prev) =>
        prev.map((card) => (card.id === cardId ? data : card)),
      );

      return data;
    } catch (error: any) {
      console.error("Error updating credit card:", error);
      throw error;
    }
  };

  // Delete credit card
  const deleteCreditCard = async (cardId: string) => {
    try {
      const { error } = await supabase
        .from("credit_cards")
        .update({ is_active: false })
        .eq("id", cardId);

      if (error) throw error;

      setCreditCards((prev) => prev.filter((card) => card.id !== cardId));
    } catch (error: any) {
      console.error("Error deleting credit card:", error);
      throw error;
    }
  };

  // Make payment
  const makePayment = async (cardId: string, amount: number) => {
    try {
      // Create payment transaction
      const { error: transactionError } = await supabase
        .from("credit_card_transactions")
        .insert({
          credit_card_id: cardId,
          user_id: user!.id,
          amount: amount,
          description: "Payment",
          transaction_type: "payment",
          transaction_date: new Date().toISOString().split("T")[0],
        });

      if (transactionError) throw transactionError;

      // Update credit card balance
      const card = creditCards.find((c) => c.id === cardId);
      if (card) {
        await updateCreditCard(cardId, {
          current_balance: Math.max(0, card.current_balance - amount),
          last_payment_date: new Date().toISOString().split("T")[0],
          last_payment_amount: amount,
        });
      }

      toast({
        title: "Payment Recorded",
        description: `Payment of ₹${amount.toLocaleString()} has been recorded.`,
      });
    } catch (error: any) {
      console.error("Error making payment:", error);
      toast({
        title: "Error",
        description: "Failed to record payment. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  // Mark alert as read
  const markAlertAsRead = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from("credit_card_alerts")
        .update({ is_read: true })
        .eq("id", alertId);

      if (error) throw error;

      setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
    } catch (error: any) {
      console.error("Error marking alert as read:", error);
    }
  };

  // Calculate credit card summaries
  const creditCardSummary: CreditCardSummary[] = creditCards.map((card) => {
    const utilizationRatio =
      card.credit_limit > 0
        ? (card.current_balance / card.credit_limit) * 100
        : 0;
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // Calculate next payment due date
    let nextDueDate = new Date(
      currentYear,
      currentMonth,
      card.payment_due_date,
    );
    if (nextDueDate <= today) {
      nextDueDate = new Date(
        currentYear,
        currentMonth + 1,
        card.payment_due_date,
      );
    }

    const daysUntilDue = Math.ceil(
      (nextDueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );

    let status: CreditCardSummary["status"] = "good";
    if (daysUntilDue < 0) {
      status = "overdue";
    } else if (daysUntilDue <= 3) {
      status = "due_soon";
    } else if (utilizationRatio >= 80) {
      status = "warning";
    }

    return {
      card,
      currentUtilization: utilizationRatio,
      availableCredit: card.credit_limit - card.current_balance,
      nextPaymentDue: nextDueDate.toISOString(),
      status,
      daysUntilDue,
    };
  });

  return {
    creditCards,
    alerts,
    creditCardSummary,
    loading,
    createCreditCard,
    updateCreditCard,
    deleteCreditCard,
    makePayment,
    markAlertAsRead,
  };
};
