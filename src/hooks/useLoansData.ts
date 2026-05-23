import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loan, LoanTransaction } from "@/types/financial";
import { executeSupabaseQuery } from "@/utils/supabaseUtils";

export const useLoansData = (user: User | null) => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loanTransactions, setLoanTransactions] = useState<LoanTransaction[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchLoans = async () => {
    if (!user) {
      setLoans([]);
      return;
    }

    try {
      setLoading(true);
      console.log("Fetching loans for user:", user.id);

      const { data, error } = await executeSupabaseQuery(
        () =>
          supabase
            .from("loans")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        { context: "Fetching Loans" },
      );

      if (error) {
        console.error("Error fetching loans:", error);
        throw error;
      }

      console.log("Fetched loans:", data);

      // Map database fields to interface with proper type casting
      const mappedLoans: Loan[] = (data || []).map((loan) => ({
        id: loan.id,
        name: loan.name,
        principalAmount: loan.principal_amount,
        downPayment: loan.down_payment || 0,
        interestRate: loan.interest_rate,
        startDate: loan.start_date,
        emiAmount: loan.emi_amount,
        emiDate: loan.emi_date,
        tenureMonths: loan.tenure_months,
        emiType:
          (loan.emi_type as "no_cost" | "reducing_interest") ||
          "reducing_interest",
        status: loan.status as "active" | "closed" | "paused",
        sourceId: loan.source_id,
        reminderEnabled: loan.reminder_enabled,
        createdAt: loan.created_at,
        updatedAt: loan.updated_at,
        userId: loan.user_id,
        totalPayableAmount: loan.total_payable_amount,
        totalInterestAmount: loan.total_interest_amount,
        remainingPrincipal: loan.remaining_principal,
        lastPaymentDate: loan.last_payment_date,
        // Required fields for interface compatibility
        savedAmount: 0,
        color: "#3b82f6",
        icon: "calculator",
        transactions: [],
      }));

      setLoans(mappedLoans);
    } catch (error) {
      console.error("Error fetching loans:", error);
      toast({
        title: "Error",
        description: "Failed to fetch loans",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLoanTransactions = async () => {
    if (!user) {
      setLoanTransactions([]);
      return;
    }

    try {
      console.log("Fetching loan transactions for user:", user.id);

      const { data, error } = await supabase
        .from("loan_transactions")
        .select(
          `
          *,
          loans!inner(user_id)
        `,
        )
        .eq("loans.user_id", user.id)
        .order("transaction_date", { ascending: false });

      if (error) {
        console.error("Error fetching loan transactions:", error);
        throw error;
      }

      console.log("Fetched loan transactions:", data);

      // Map database fields to interface with proper type casting
      const mappedTransactions: LoanTransaction[] = (data || []).map(
        (transaction) => ({
          id: transaction.id,
          loanId: transaction.loan_id,
          amount: transaction.amount,
          transactionDate: transaction.transaction_date,
          type: transaction.type as "emi" | "prepayment" | "partial_prepayment",
          principalPaid: transaction.principal_paid,
          interestPaid: transaction.interest_paid,
          note: transaction.note,
          createdAt: transaction.created_at,
          remainingBalance: transaction.remaining_balance,
          recalculatedEmi: transaction.recalculated_emi,
          updatedTenure: transaction.updated_tenure,
        }),
      );

      setLoanTransactions(mappedTransactions);
    } catch (error) {
      console.error("Error fetching loan transactions:", error);
      toast({
        title: "Error",
        description: "Failed to fetch loan transactions",
        variant: "destructive",
      });
    }
  };

  const calculateEMI = (
    principal: number,
    annualRate: number,
    tenureMonths: number,
    emiType: "no_cost" | "reducing_interest",
  ): number => {
    if (emiType === "no_cost") {
      return principal / tenureMonths;
    }

    if (annualRate === 0) {
      return principal / tenureMonths;
    }

    const monthlyRate = annualRate / (12 * 100);
    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1);

    return Math.round(emi * 100) / 100;
  };

  const addLoan = async (
    loanData: Omit<
      Loan,
      | "id"
      | "createdAt"
      | "updatedAt"
      | "userId"
      | "savedAmount"
      | "color"
      | "icon"
      | "transactions"
    >,
  ) => {
    if (!user) return;

    try {
      setLoading(true);
      console.log("Adding loan:", loanData);

      // Calculate final principal after down payment
      const finalPrincipal =
        loanData.principalAmount - (loanData.downPayment || 0);

      // Calculate EMI based on type
      const calculatedEMI = calculateEMI(
        finalPrincipal,
        loanData.interestRate,
        loanData.tenureMonths,
        loanData.emiType,
      );

      let totalPayable = calculatedEMI * loanData.tenureMonths;
      let totalInterest = totalPayable - finalPrincipal;

      // For no-cost EMI, there's no interest
      if (loanData.emiType === "no_cost") {
        totalInterest = 0;
        totalPayable = finalPrincipal;
      }

      const { data, error } = await supabase
        .from("loans")
        .insert([
          {
            name: loanData.name,
            principal_amount: loanData.principalAmount,
            down_payment: loanData.downPayment || 0,
            interest_rate: loanData.interestRate,
            start_date: loanData.startDate,
            emi_amount: calculatedEMI,
            emi_date: loanData.emiDate,
            tenure_months: loanData.tenureMonths,
            emi_type: loanData.emiType,
            status: loanData.status,
            source_id: loanData.sourceId,
            reminder_enabled: loanData.reminderEnabled,
            user_id: user.id,
            total_payable_amount: totalPayable,
            total_interest_amount: totalInterest,
            remaining_principal: finalPrincipal,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Error adding loan:", error);
        throw error;
      }

      console.log("Added loan:", data);
      await fetchLoans();

      toast({
        title: "Success",
        description: "Loan added successfully",
      });
    } catch (error) {
      console.error("Error adding loan:", error);
      toast({
        title: "Error",
        description: "Failed to add loan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addLoanTransaction = async (
    transactionData: Omit<LoanTransaction, "id" | "createdAt">,
  ) => {
    if (!user) return;

    try {
      setLoading(true);
      console.log("Adding loan transaction:", transactionData);

      // Get loan details for calculations
      const loan = loans.find((l) => l.id === transactionData.loanId);
      if (!loan) throw new Error("Loan not found");

      // Calculate interest and principal components
      const remainingPrincipal =
        loan.remainingPrincipal || loan.principalAmount;
      const monthlyRate = loan.interestRate / (12 * 100);

      let principalPaid = transactionData.principalPaid;
      let interestPaid = transactionData.interestPaid;
      let remainingBalance = remainingPrincipal;

      if (transactionData.type === "emi") {
        // For EMI, calculate interest on remaining balance
        interestPaid = remainingPrincipal * monthlyRate;
        principalPaid = transactionData.amount - interestPaid;
        remainingBalance = Math.max(0, remainingPrincipal - principalPaid);
      } else if (
        transactionData.type === "prepayment" ||
        transactionData.type === "partial_prepayment"
      ) {
        // For prepayments, entire amount goes to principal
        principalPaid = transactionData.amount;
        interestPaid = 0;
        remainingBalance = Math.max(0, remainingPrincipal - principalPaid);
      }

      const { data, error } = await supabase
        .from("loan_transactions")
        .insert([
          {
            loan_id: transactionData.loanId,
            amount: transactionData.amount,
            transaction_date: transactionData.transactionDate,
            type: transactionData.type,
            principal_paid: principalPaid,
            interest_paid: interestPaid,
            note: transactionData.note,
            remaining_balance: remainingBalance,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Error adding loan transaction:", error);
        throw error;
      }

      // Update loan's remaining principal and last payment date
      await supabase
        .from("loans")
        .update({
          remaining_principal: remainingBalance,
          last_payment_date: transactionData.transactionDate,
          status: remainingBalance <= 0 ? "closed" : loan.status,
        })
        .eq("id", transactionData.loanId);

      console.log("Added loan transaction:", data);
      await fetchLoanTransactions();
      await fetchLoans();

      toast({
        title: "Success",
        description: "Loan transaction added successfully",
      });
    } catch (error) {
      console.error("Error adding loan transaction:", error);
      toast({
        title: "Error",
        description: "Failed to add loan transaction",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const processLumpSumPayment = async (
    loanId: string,
    amount: number,
    recalculationType: "reduce_tenure" | "reduce_emi" = "reduce_tenure",
  ) => {
    if (!user) return;

    try {
      setLoading(true);

      // Call the database function to recalculate loan terms
      const { data, error } = await supabase.rpc(
        "recalculate_loan_after_prepayment",
        {
          loan_id_param: loanId,
          prepayment_amount: amount,
          recalculation_type: recalculationType,
        },
      );

      if (error) throw error;

      const recalculation = data[0];

      // Add the prepayment transaction
      await addLoanTransaction({
        loanId,
        amount,
        transactionDate: new Date().toISOString().split("T")[0],
        type: "prepayment",
        principalPaid: amount,
        interestPaid: 0,
        recalculatedEmi: recalculation.new_emi,
        updatedTenure: recalculation.new_tenure,
      });

      // Update the loan with new terms
      await supabase
        .from("loans")
        .update({
          emi_amount: recalculation.new_emi,
          tenure_months: recalculation.new_tenure,
          total_interest_amount: recalculation.new_total_interest,
          total_payable_amount:
            recalculation.new_emi * recalculation.new_tenure,
        })
        .eq("id", loanId);

      await fetchLoans();

      toast({
        title: "Success",
        description: `Loan recalculated successfully. ${recalculationType === "reduce_tenure" ? "Tenure reduced" : "EMI reduced"}.`,
      });
    } catch (error) {
      console.error("Error processing lump sum payment:", error);
      toast({
        title: "Error",
        description: "Failed to process lump sum payment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateLoan = async (id: string, updates: Partial<Loan>) => {
    if (!user) return;

    try {
      setLoading(true);
      // Prepare update object with correct field mappings
      const updateData: any = {};

      if (updates.name !== undefined) updateData.name = updates.name;
      if (updates.principalAmount !== undefined)
        updateData.principal_amount = updates.principalAmount;
      if (updates.downPayment !== undefined)
        updateData.down_payment = updates.downPayment;
      if (updates.interestRate !== undefined)
        updateData.interest_rate = updates.interestRate;
      if (updates.startDate !== undefined)
        updateData.start_date = updates.startDate;
      if (updates.emiAmount !== undefined)
        updateData.emi_amount = updates.emiAmount;
      if (updates.emiDate !== undefined) updateData.emi_date = updates.emiDate;
      if (updates.tenureMonths !== undefined)
        updateData.tenure_months = updates.tenureMonths;
      if (updates.emiType !== undefined) updateData.emi_type = updates.emiType;
      if (updates.status !== undefined) updateData.status = updates.status;
      if (updates.sourceId !== undefined)
        updateData.source_id = updates.sourceId;
      if (updates.reminderEnabled !== undefined)
        updateData.reminder_enabled = updates.reminderEnabled;
      if (updates.remainingPrincipal !== undefined)
        updateData.remaining_principal = updates.remainingPrincipal;
      if (updates.totalPayableAmount !== undefined)
        updateData.total_payable_amount = updates.totalPayableAmount;
      if (updates.totalInterestAmount !== undefined)
        updateData.total_interest_amount = updates.totalInterestAmount;
      if (updates.lastPaymentDate !== undefined)
        updateData.last_payment_date = updates.lastPaymentDate;

      // Add updated timestamp
      updateData.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from("loans")
        .update(updateData)
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      await fetchLoans();

      toast({
        title: "Success",
        description: "Loan updated successfully",
      });
    } catch (error) {
      console.error("Error updating loan:", error);
      toast({
        title: "Error",
        description: "Failed to update loan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteLoan = async (id: string) => {
    if (!user) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from("loans")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      await fetchLoans();
      await fetchLoanTransactions();

      toast({
        title: "Success",
        description: "Loan deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting loan:", error);
      toast({
        title: "Error",
        description: "Failed to delete loan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      console.log(
        "User changed, fetching loans and transactions for:",
        user.id,
      );
      fetchLoans();
      fetchLoanTransactions();
    } else {
      console.log("No user, clearing loans and transactions");
      setLoans([]);
      setLoanTransactions([]);
    }
  }, [user]);

  return {
    loans,
    loanTransactions,
    loading,
    addLoan,
    addLoanTransaction,
    updateLoan,
    deleteLoan,
    processLumpSumPayment,
    refetch: () => {
      fetchLoans();
      fetchLoanTransactions();
    },
  };
};
