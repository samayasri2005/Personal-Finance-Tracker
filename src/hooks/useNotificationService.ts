import { useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { useNotifications } from "./useNotifications";
import { LendingTransaction, Loan } from "@/types/financial";

interface NotificationServiceProps {
  user: User | null;
  lendingTransactions: LendingTransaction[];
  loans: Loan[];
}

export const useNotificationService = ({
  user,
  lendingTransactions,
  loans,
}: NotificationServiceProps) => {
  const { createNotification, notifications } = useNotifications(user);

  // Check for existing notifications to avoid duplicates
  const hasNotificationForTransaction = (
    transactionId: string,
    type: string,
  ) => {
    return notifications.some(
      (n) =>
        n.relatedId === transactionId &&
        n.type === type &&
        n.scheduledFor === new Date().toISOString().split("T")[0],
    );
  };

  const checkDueDateReminders = async () => {
    if (!user || !createNotification) return;

    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

    // Check for due and overdue lending transactions
    const dueSoonTransactions = lendingTransactions.filter((transaction) => {
      if (
        transaction.status !== "pending" ||
        transaction.type !== "given" ||
        !transaction.dueDate
      ) {
        return false;
      }

      const dueDate = new Date(transaction.dueDate);
      return dueDate <= threeDaysLater;
    });

    for (const transaction of dueSoonTransactions) {
      if (!hasNotificationForTransaction(transaction.id, "due_date")) {
        const dueDate = new Date(transaction.dueDate!);
        const isOverdue = dueDate < today;
        const isDueToday = dueDate.toDateString() === today.toDateString();

        let title: string;
        let message: string;

        if (isOverdue) {
          const daysOverdue = Math.ceil(
            (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24),
          );
          title = "Payment Overdue!";
          message = `${transaction.personName} owes you ₹${transaction.amount.toLocaleString()} (${daysOverdue} days overdue)`;
        } else if (isDueToday) {
          title = "Payment Due Today";
          message = `${transaction.personName} should repay ₹${transaction.amount.toLocaleString()} today`;
        } else {
          const daysUntilDue = Math.ceil(
            (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
          );
          title = "Payment Due Soon";
          message = `${transaction.personName} owes you ₹${transaction.amount.toLocaleString()} (due in ${daysUntilDue} days)`;
        }

        await createNotification({
          title,
          message,
          type: "due_date",
          relatedId: transaction.id,
          scheduledFor: todayStr,
        });
      }
    }
  };

  const checkEmiReminders = async () => {
    if (!user || !createNotification) return;

    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    // Check for EMIs due today
    const emisDueToday = loans.filter((loan) => {
      if (loan.status !== "active") return false;

      // Handle missing emiDate
      if (typeof loan.emiDate !== "number") return false;

      const emiDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        loan.emiDate,
      );
      return emiDate.toDateString() === today.toDateString();
    });

    for (const loan of emisDueToday) {
      if (!hasNotificationForTransaction(loan.id, "emi_reminder")) {
        await createNotification({
          title: "EMI Due Today",
          message: `Your EMI of ₹${loan.emiAmount.toLocaleString()} for ${loan.name} is due today`,
          type: "emi_reminder",
          relatedId: loan.id,
          scheduledFor: todayStr,
        });
      }
    }
  };

  useEffect(() => {
    if (user && lendingTransactions.length > 0) {
      checkDueDateReminders();
    }
  }, [user, lendingTransactions]);

  useEffect(() => {
    if (user && loans.length > 0) {
      checkEmiReminders();
    }
  }, [user, loans]);

  return {
    checkDueDateReminders,
    checkEmiReminders,
  };
};
