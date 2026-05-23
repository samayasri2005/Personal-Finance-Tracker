import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { logErrorDetails, analyzeSupabaseError } from "@/utils/errorDebugger";
import {
  Policy,
  PolicyType,
  PolicyTransaction,
  PolicySummary,
  PolicyDueInfo,
  CreatePolicyInput,
  CreatePolicyTransactionInput,
  UpdatePolicyInput,
  PolicySearchParams,
} from "@/types/policy";

// Hook to fetch policy types
export const usePolicyTypes = () => {
  return useQuery({
    queryKey: ["policy-types"],
    queryFn: async (): Promise<PolicyType[]> => {
      const { data, error } = await supabase
        .from("policy_types")
        .select("*")
        .order("name");

      if (error) {
        // If table doesn't exist, return empty array instead of throwing
        if (
          error.code === "PGRST116" ||
          error.message.includes('relation "policy_types" does not exist')
        ) {
          return [];
        }
        throw error;
      }
      return data || [];
    },
    retry: false,
  });
};

// Hook to fetch policies for current user
export const usePolicies = (params?: PolicySearchParams) => {
  return useQuery({
    queryKey: ["policies", params],
    queryFn: async (): Promise<Policy[]> => {
      let query = supabase
        .from("policies")
        .select(
          `
          *,
          policy_type:policy_types(*),
          transactions:policy_transactions(*)
        `,
        )
        .order("created_at", { ascending: false });

      // Apply filters if provided
      if (params?.filters) {
        const {
          status,
          payment_frequency,
          policy_type_id,
          has_maturity_benefit,
          is_overdue,
        } = params.filters;

        if (status && status.length > 0) {
          query = query.in("status", status);
        }

        if (payment_frequency && payment_frequency.length > 0) {
          query = query.in("payment_frequency", payment_frequency);
        }

        if (policy_type_id && policy_type_id.length > 0) {
          query = query.in("policy_type_id", policy_type_id);
        }

        if (has_maturity_benefit !== undefined) {
          query = query.eq("has_maturity_benefit", has_maturity_benefit);
        }

        if (is_overdue) {
          query = query.lt(
            "next_due_date",
            new Date().toISOString().split("T")[0],
          );
        }
      }

      // Apply search query
      if (params?.query) {
        query = query.or(
          `name.ilike.%${params.query}%,company_provider.ilike.%${params.query}%`,
        );
      }

      // Apply sorting
      if (params?.sort_by && params?.sort_order) {
        query = query.order(params.sort_by, {
          ascending: params.sort_order === "asc",
        });
      }

      // Apply pagination
      if (params?.limit) {
        query = query.limit(params.limit);
        if (params.offset) {
          query = query.range(params.offset, params.offset + params.limit - 1);
        }
      }

      const { data, error } = await query;

      if (error) {
        // If table doesn't exist, return empty array instead of throwing
        if (
          error.code === "PGRST116" ||
          error.message.includes('relation "policies" does not exist')
        ) {
          return [];
        }
        throw error;
      }
      return data || [];
    },
  });
};

// Hook to fetch a single policy
export const usePolicy = (policyId: string) => {
  return useQuery({
    queryKey: ["policy", policyId],
    queryFn: async (): Promise<Policy | null> => {
      const { data, error } = await supabase
        .from("policies")
        .select(
          `
          *,
          policy_type:policy_types(*),
          transactions:policy_transactions(*)
        `,
        )
        .eq("id", policyId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!policyId,
  });
};

// Hook to fetch policy summary
export const usePolicySummary = () => {
  return useQuery({
    queryKey: ["policy-summary"],
    retry: false,
    queryFn: async (): Promise<PolicySummary> => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error("Not authenticated");

      const { data, error } = await supabase.rpc("get_policy_summary", {
        user_id_param: user.user.id,
      });

      if (error) {
        // If function doesn't exist, return default values
        if (
          error.code === "PGRST202" ||
          error.message.includes('function "get_policy_summary" does not exist')
        ) {
          return {
            total_active_policies: 0,
            premiums_due_this_month: 0,
            upcoming_maturities: 0,
            overdue_premiums: 0,
            total_premiums_paid_this_year: 0,
          };
        }
        throw error;
      }
      return (
        data[0] || {
          total_active_policies: 0,
          premiums_due_this_month: 0,
          upcoming_maturities: 0,
          overdue_premiums: 0,
          total_premiums_paid_this_year: 0,
        }
      );
    },
  });
};

// Hook to fetch policies due soon
export const usePoliciesDueSoon = (daysAhead: number = 7) => {
  return useQuery({
    queryKey: ["policies-due-soon", daysAhead],
    retry: false,
    queryFn: async (): Promise<PolicyDueInfo[]> => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error("Not authenticated");

      const { data, error } = await supabase.rpc("get_policies_due_soon", {
        user_id_param: user.user.id,
        days_ahead: daysAhead,
      });

      if (error) {
        // If function doesn't exist, return empty array
        if (
          error.code === "PGRST202" ||
          error.message.includes(
            'function "get_policies_due_soon" does not exist',
          )
        ) {
          return [];
        }
        throw error;
      }
      return data || [];
    },
  });
};

// Hook to manage policy mutations
export const usePolicyMutations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createPolicy = useMutation({
    mutationFn: async (policyData: CreatePolicyInput): Promise<Policy> => {
      // Calculate next due date
      const startDate = new Date(policyData.start_date);
      let nextDueDate = new Date(startDate);

      switch (policyData.payment_frequency) {
        case "monthly":
          nextDueDate.setMonth(nextDueDate.getMonth() + 1);
          break;
        case "quarterly":
          nextDueDate.setMonth(nextDueDate.getMonth() + 3);
          break;
        case "half_yearly":
          nextDueDate.setMonth(nextDueDate.getMonth() + 6);
          break;
        case "twice":
          nextDueDate.setMonth(nextDueDate.getMonth() + 6);
          break;
        case "yearly":
          nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
          break;
        case "one_time":
          nextDueDate = startDate;
          break;
      }

      // Get the current user ID
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        throw new Error("User not authenticated");
      }

      const { data, error } = await supabase
        .from("policies")
        .insert({
          ...policyData,
          user_id: user.user.id, // Explicitly set user_id for RLS
          next_due_date: nextDueDate.toISOString().split("T")[0],
        })
        .select()
        .single();

      if (error) {
        console.error("Database error details:", {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["policies"] });
      queryClient.invalidateQueries({ queryKey: ["policy-summary"] });
      queryClient.invalidateQueries({ queryKey: ["policies-due-soon"] });
      toast({
        title: "Success",
        description: "Policy added successfully!",
      });
    },
    onError: (error: any) => {
      // Use debugging utility for better error analysis
      logErrorDetails(error, "Creating Policy");

      let errorMessage = analyzeSupabaseError(error);

      if (
        error?.code === "PGRST116" ||
        error?.message?.includes('relation "policies" does not exist')
      ) {
        errorMessage =
          "Database tables not set up. Please run the database migration first.";
      } else if (error?.code === "23505") {
        errorMessage = "A policy with this information already exists.";
      } else if (error?.code === "23502") {
        errorMessage =
          "Missing required information. Please fill in all required fields.";
      } else if (error?.code === "42P01") {
        errorMessage =
          "Database table missing. Please set up the database first.";
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error Adding Policy",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const updatePolicy = useMutation({
    mutationFn: async (policyData: UpdatePolicyInput): Promise<Policy> => {
      const { id, ...updateData } = policyData;

      const { data, error } = await supabase
        .from("policies")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.error("Database error details:", {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["policies"] });
      queryClient.invalidateQueries({ queryKey: ["policy-summary"] });
      toast({
        title: "Success",
        description: "Policy updated successfully!",
      });
    },
    onError: (error: any) => {
      console.error("Error updating policy:", {
        code: error?.code,
        message: error?.message,
        details: error?.details,
        hint: error?.hint,
        fullError: error,
      });

      let errorMessage = "Failed to update policy. Please try again.";

      if (
        error?.code === "PGRST116" ||
        error?.message?.includes('relation "policies" does not exist')
      ) {
        errorMessage =
          "Database tables not set up. Please run the database migration first.";
      } else if (error?.code === "23505") {
        errorMessage = "A policy with this information already exists.";
      } else if (error?.code === "23502") {
        errorMessage =
          "Missing required information. Please fill in all required fields.";
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error Updating Policy",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const deletePolicy = useMutation({
    mutationFn: async (policyId: string): Promise<void> => {
      const { error } = await supabase
        .from("policies")
        .delete()
        .eq("id", policyId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["policies"] });
      queryClient.invalidateQueries({ queryKey: ["policy-summary"] });
      toast({
        title: "Success",
        description: "Policy deleted successfully!",
      });
    },
    onError: (error: any) => {
      console.error("Error deleting policy:", {
        code: error?.code,
        message: error?.message,
        details: error?.details,
        hint: error?.hint,
        fullError: error,
      });

      let errorMessage = "Failed to delete policy. Please try again.";

      if (
        error?.code === "PGRST116" ||
        error?.message?.includes('relation "policies" does not exist')
      ) {
        errorMessage =
          "Database tables not set up. Please run the database migration first.";
      } else if (error?.code === "23503") {
        errorMessage =
          "Cannot delete policy with existing transactions. Delete transactions first.";
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error Deleting Policy",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const addPolicyTransaction = useMutation({
    mutationFn: async (
      transactionData: CreatePolicyTransactionInput,
    ): Promise<PolicyTransaction> => {
      // Get the current user ID
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        throw new Error("User not authenticated");
      }

      const { data, error } = await supabase
        .from("policy_transactions")
        .insert({
          ...transactionData,
          user_id: user.user.id, // Explicitly set user_id for RLS
        })
        .select()
        .single();

      if (error) {
        console.error("Database error details:", {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["policies"] });
      queryClient.invalidateQueries({ queryKey: ["policy-summary"] });
      queryClient.invalidateQueries({ queryKey: ["policies-due-soon"] });
      toast({
        title: "Success",
        description: "Premium payment recorded successfully!",
      });
    },
    onError: (error: any) => {
      console.error("Error adding policy transaction:", {
        code: error?.code,
        message: error?.message,
        details: error?.details,
        hint: error?.hint,
        fullError: error,
      });

      let errorMessage = "Failed to record payment. Please try again.";

      if (
        error?.code === "PGRST116" ||
        error?.message?.includes(
          'relation "policy_transactions" does not exist',
        )
      ) {
        errorMessage =
          "Database tables not set up. Please run the database migration first.";
      } else if (error?.code === "23505") {
        errorMessage = "This transaction already exists.";
      } else if (error?.code === "23502") {
        errorMessage = "Missing required transaction information.";
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error Recording Payment",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  return {
    createPolicy,
    updatePolicy,
    deletePolicy,
    addPolicyTransaction,
  };
};

// Hook to fetch policy transactions
export const usePolicyTransactions = (policyId?: string) => {
  return useQuery({
    queryKey: ["policy-transactions", policyId],
    queryFn: async (): Promise<PolicyTransaction[]> => {
      let query = supabase
        .from("policy_transactions")
        .select("*")
        .order("transaction_date", { ascending: false });

      if (policyId) {
        query = query.eq("policy_id", policyId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    },
  });
};

// Hook for calculating policy progress
export const usePolicyProgress = (policy: Policy) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!policy) return;

    if (policy.total_tenure_months && policy.total_tenure_months > 0) {
      // Calculate based on time elapsed
      const startDate = new Date(policy.start_date);
      const currentDate = new Date();
      const monthsElapsed =
        (currentDate.getFullYear() - startDate.getFullYear()) * 12 +
        (currentDate.getMonth() - startDate.getMonth());

      const progressPercentage = Math.min(
        (monthsElapsed / policy.total_tenure_months) * 100,
        100,
      );
      setProgress(progressPercentage);
    } else if (policy.has_maturity_benefit && policy.maturity_date) {
      // Calculate based on maturity date
      const startDate = new Date(policy.start_date);
      const maturityDate = new Date(policy.maturity_date);
      const currentDate = new Date();

      const totalDuration = maturityDate.getTime() - startDate.getTime();
      const elapsedDuration = currentDate.getTime() - startDate.getTime();

      const progressPercentage = Math.min(
        (elapsedDuration / totalDuration) * 100,
        100,
      );
      setProgress(progressPercentage);
    } else {
      // Calculate based on payments made
      const transactions = policy.transactions || [];
      const premiumTransactions = transactions.filter(
        (t) => t.transaction_type === "premium" && t.payment_status === "paid",
      );

      // Assume progress based on number of payments (if we have tenure info)
      if (policy.total_tenure_months) {
        const paymentsPerYear =
          policy.payment_frequency === "monthly"
            ? 12
            : policy.payment_frequency === "quarterly"
              ? 4
              : policy.payment_frequency === "half_yearly" ||
                  policy.payment_frequency === "twice"
                ? 2
                : 1;
        const totalExpectedPayments = Math.ceil(
          policy.total_tenure_months / (12 / paymentsPerYear),
        );
        const progressPercentage = Math.min(
          (premiumTransactions.length / totalExpectedPayments) * 100,
          100,
        );
        setProgress(progressPercentage);
      } else {
        setProgress(0);
      }
    }
  }, [policy]);

  return progress;
};
