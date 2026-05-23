import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  isNetworkError,
  getNetworkErrorMessage,
  retryWithBackoff,
} from "@/utils/networkUtils";
import { logError, getErrorMessage } from "@/utils/errorLogger";
import {
  FamilyContextType,
  FamilyMode,
  FamilyGroup,
  FamilyMember,
  FamilyRole,
  FamilyPermissions,
  SharedBudget,
  SharedGoal,
  FamilyExpense,
  FamilyLoan,
  FamilyInvite,
} from "@/types/family";

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export const useFamilyContext = () => {
  const context = useContext(FamilyContext);
  if (context === undefined) {
    throw new Error("useFamilyContext must be used within a FamilyProvider");
  }
  return context;
};

interface FamilyProviderProps {
  children: React.ReactNode;
  user: User | null;
}

export const FamilyProvider: React.FC<FamilyProviderProps> = ({
  children,
  user,
}) => {
  const [currentMode, setCurrentMode] = useState<FamilyMode>("personal");
  const [currentFamily, setCurrentFamily] = useState<FamilyGroup | null>(null);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [userFamilyRole, setUserFamilyRole] = useState<FamilyRole | null>(null);
  const [familyPermissions, setFamilyPermissions] =
    useState<FamilyPermissions | null>(null);
  const [sharedBudgets, setSharedBudgets] = useState<SharedBudget[]>([]);
  const [sharedGoals, setSharedGoals] = useState<SharedGoal[]>([]);
  const [familyExpenses, setFamilyExpenses] = useState<FamilyExpense[]>([]);
  const [familyLoans, setFamilyLoans] = useState<FamilyLoan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  // Helper function to extract meaningful error messages
  const extractErrorMessage = (
    err: any,
    defaultMessage: string = "An error occurred",
  ): string => {
    // Handle network errors specifically
    if (isNetworkError(err)) {
      return getNetworkErrorMessage(err);
    }

    if (err?.message) {
      return err.message;
    } else if (err?.error?.message) {
      return err.error.message;
    } else if (err?.details) {
      return err.details;
    } else if (err?.hint) {
      return err.hint;
    } else if (err?.code) {
      return `Database error (${err.code})`;
    } else if (typeof err === "string") {
      return err;
    } else if (err && typeof err === "object") {
      // Try to extract meaningful error information
      if (err.status === 404) {
        return "Resource not found. Please check the database setup.";
      } else if (err.status === 401) {
        return "Authentication failed. Please sign in again.";
      } else if (err.status === 403) {
        return "Permission denied. Check your database permissions.";
      } else if (err.status === 0 || !err.status) {
        return "Network error: Unable to reach the server. Please check your connection.";
      } else {
        return `Request failed with status ${err.status || "unknown"}`;
      }
    }
    return defaultMessage;
  };

  // Default permissions for different roles
  const getDefaultPermissions = (role: FamilyRole): FamilyPermissions => {
    switch (role) {
      case "admin":
        return {
          can_view_shared_budget: true,
          can_edit_shared_budget: true,
          can_view_shared_goals: true,
          can_edit_shared_goals: true,
          can_view_family_expenses: true,
          can_add_family_expenses: true,
          can_view_member_data: true,
          can_manage_members: true,
        };
      case "member":
        return {
          can_view_shared_budget: true,
          can_edit_shared_budget: false,
          can_view_shared_goals: true,
          can_edit_shared_goals: true,
          can_view_family_expenses: true,
          can_add_family_expenses: true,
          can_view_member_data: false,
          can_manage_members: false,
        };
      case "child":
        return {
          can_view_shared_budget: false,
          can_edit_shared_budget: false,
          can_view_shared_goals: true,
          can_edit_shared_goals: false,
          can_view_family_expenses: false,
          can_add_family_expenses: false,
          can_view_member_data: false,
          can_manage_members: false,
          spending_limit: 1000,
          restricted_categories: [],
        };
      default:
        return {
          can_view_shared_budget: false,
          can_edit_shared_budget: false,
          can_view_shared_goals: false,
          can_edit_shared_goals: false,
          can_view_family_expenses: false,
          can_add_family_expenses: false,
          can_view_member_data: false,
          can_manage_members: false,
        };
    }
  };

  // Load user's family data on component mount
  useEffect(() => {
    if (user) {
      loadUserFamilyData();
    } else {
      resetFamilyState();
    }
  }, [user]);

  const resetFamilyState = () => {
    setCurrentFamily(null);
    setFamilyMembers([]);
    setUserFamilyRole(null);
    setFamilyPermissions(null);
    setSharedBudgets([]);
    setSharedGoals([]);
    setFamilyExpenses([]);
    setFamilyLoans([]);
    setCurrentMode("personal");
  };

  const loadUserFamilyData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      console.log("Loading family data for user:", user.id);

      // Check if family tables exist by attempting a simple query
      const { error: tableCheckError } = await supabase
        .from("fm_members")
        .select("id")
        .limit(1);

      if (tableCheckError) {
        console.log("Family tables not available yet:", tableCheckError);
        // Family mode not set up yet, this is expected
        setLoading(false);
        return;
      }

      // Check if user is part of any household with retry logic
      const { data: memberData, error: memberError } = await retryWithBackoff(
        () =>
          supabase
            .from("fm_members")
            .select(
              `
              *,
              fm_households (*)
            `,
            )
            .eq("user_id", user.id)
            .eq("is_active", true)
            .single(),
        2, // Max 2 retries for this operation
        500, // Start with 500ms delay
      );

      if (memberError && memberError.code !== "PGRST116") {
        throw memberError;
      }

      if (memberData) {
        setCurrentFamily(memberData.fm_households);
        setUserFamilyRole(memberData.role);
        setFamilyPermissions(memberData.permissions);

        // Load all family members
        await loadFamilyMembers(memberData.household_id);

        // Load shared data
        await loadSharedData(memberData.household_id);
      }
    } catch (err: any) {
      console.error("Error loading family data:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to load family data",
      );
      console.log("Detailed error info:", {
        error: err,
        message: err?.message,
        code: err?.code,
        details: err?.details,
        hint: err?.hint,
      });
    } finally {
      setLoading(false);
    }
  };

  const loadFamilyMembers = async (householdId: string) => {
    const { data, error } = await supabase
      .from("fm_members")
      .select("*")
      .eq("household_id", householdId)
      .eq("is_active", true);

    if (error) throw error;
    setFamilyMembers(data || []);
  };

  const loadSharedData = async (householdId: string) => {
    try {
      // Load shared budgets
      const { data: budgets, error: budgetsError } = await supabase
        .from("fm_budgets")
        .select("*")
        .eq("household_id", householdId)
        .eq("is_active", true);

      if (budgetsError) throw budgetsError;
      setSharedBudgets(budgets || []);

      // Load shared goals
      const { data: goals, error: goalsError } = await supabase
        .from("fm_goals")
        .select("*")
        .eq("household_id", householdId)
        .eq("is_active", true);

      if (goalsError) throw goalsError;
      setSharedGoals(goals || []);

      // Load family expenses
      const { data: expenses, error: expensesError } = await supabase
        .from("fm_expenses")
        .select("*")
        .eq("household_id", householdId)
        .order("created_at", { ascending: false });

      if (expensesError) throw expensesError;
      setFamilyExpenses(expenses || []);

      // Load family loans
      const { data: loans, error: loansError } = await supabase
        .from("fm_loans")
        .select("*")
        .eq("household_id", householdId)
        .eq("is_active", true);

      if (loansError) throw loansError;
      setFamilyLoans(loans || []);
    } catch (err: any) {
      const errorMessage = logError(err, {
        context: "Loading Shared Family Data",
        silent: false,
      });
      setError(errorMessage);
    }
  };

  const createFamily = async (
    familyData: Omit<
      FamilyGroup,
      "id" | "created_at" | "updated_at" | "invite_code"
    >,
  ) => {
    if (!user) {
      console.error("Create family failed: User not authenticated");
      throw new Error("User not authenticated");
    }

    console.log("Creating family with data:", familyData);
    console.log("User ID:", user.id);

    setLoading(true);
    try {
      // First, check if the new tables exist
      console.log("Checking if fm_households table exists...");
      const { error: tableCheck } = await supabase
        .from("fm_households")
        .select("id")
        .limit(1);

      if (tableCheck) {
        console.error("Table check failed:", tableCheck);
        console.error("Table check error code:", tableCheck.code);
        console.error("Table check error message:", tableCheck.message);
        console.error("Table check error details:", tableCheck.details);

        if (
          tableCheck.code === "42P17" ||
          tableCheck.message?.includes("infinite recursion")
        ) {
          throw new Error(
            "RLS_RECURSION_ERROR: The database has infinite recursion in RLS policies. You must run the FIXED migration script: cleanup_and_recreate_family_schema_fixed.sql",
          );
        } else if (
          tableCheck.code === "42P01" ||
          tableCheck.message?.includes("relation") ||
          tableCheck.message?.includes("does not exist")
        ) {
          throw new Error(
            "Family tables not found. Please run the updated database migration script first. The script creates tables with 'fm_' prefix (fm_households, fm_members, etc.).",
          );
        } else {
          throw new Error(
            `Database connection error: ${tableCheck.message || "Unknown database error"}`,
          );
        }
      }

      console.log("Table check passed, proceeding with family creation...");
      // Generate invite code
      const inviteCode = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();

      console.log("Generated invite code:", inviteCode);

      // Create family group
      const familyInsertData = {
        ...familyData,
        created_by: user.id,
        invite_code: inviteCode,
        settings: {
          default_member_permissions: getDefaultPermissions("member"),
          default_child_permissions: getDefaultPermissions("child"),
          privacy_mode: "restricted",
          auto_approve_expenses: false,
          expense_approval_limit: 1000,
          child_spending_notifications: true,
          family_goal_visibility: "all",
        },
      };

      console.log("Family insert data:", familyInsertData);

      const { data: family, error: familyError } = await supabase
        .from("fm_households")
        .insert(familyInsertData)
        .select()
        .single();

      if (familyError) {
        console.error("Family creation error:", familyError);
        throw familyError;
      }

      console.log("Family created successfully:", family);

      // Add user as admin
      const memberInsertData = {
        user_id: user.id,
        household_id: family.id,
        role: "admin" as FamilyRole,
        email: user.email!,
        permissions: getDefaultPermissions("admin"),
        is_active: true,
      };

      console.log("Adding user as admin with data:", memberInsertData);

      const { error: memberError } = await supabase
        .from("fm_members")
        .insert(memberInsertData);

      if (memberError) {
        console.error("Member creation error:", memberError);
        throw memberError;
      }

      console.log("User added as admin successfully");

      // Reload family data
      await loadUserFamilyData();

      toast({
        title: "Family Created",
        description: `Family "${familyData.name}" has been created successfully!`,
      });
    } catch (err: any) {
      console.error("Error creating family:", err);
      console.error("Error type:", typeof err);
      console.error("Error stringified:", JSON.stringify(err, null, 2));

      // More comprehensive error logging for Supabase errors
      console.error("Error properties:");
      console.error("- err.message:", err?.message);
      console.error("- err.error:", err?.error);
      console.error("- err.details:", err?.details);
      console.error("- err.hint:", err?.hint);
      console.error("- err.code:", err?.code);
      console.error("- err.statusText:", err?.statusText);
      console.error("- err.status:", err?.status);

      // Enhanced error message extraction for Supabase errors
      let errorMessage = "Failed to create family";

      if (err?.message) {
        errorMessage = err.message;
      } else if (err?.error?.message) {
        errorMessage = err.error.message;
      } else if (err?.details) {
        errorMessage = err.details;
      } else if (err?.hint) {
        errorMessage = err.hint;
      } else if (err?.code) {
        errorMessage = `Database error (${err.code})`;
      } else if (err?.statusText) {
        errorMessage = err.statusText;
      } else if (typeof err === "string") {
        errorMessage = err;
      } else if (err && typeof err === "object") {
        // Try to extract from common Supabase error patterns
        if (err.status === 404) {
          errorMessage = "Table not found. Please run the database migration.";
        } else if (err.status === 401) {
          errorMessage = "Authentication failed. Please sign in again.";
        } else if (err.status === 403) {
          errorMessage = "Permission denied. Check your database permissions.";
        } else {
          errorMessage = `Request failed with status ${err.status || "unknown"}`;
        }
      }

      console.log("Extracted error message:", errorMessage);
      setError(errorMessage);

      // More specific error handling
      let displayMessage = errorMessage;
      if (errorMessage.includes("relation") || errorMessage.includes("42P01")) {
        displayMessage =
          "Family tables not set up. Please run the database migration first.";
      } else if (
        errorMessage.includes("duplicate") ||
        errorMessage.includes("unique")
      ) {
        displayMessage =
          "A family with this name already exists. Please choose a different name.";
      } else if (
        errorMessage.includes("auth") ||
        errorMessage.includes("JWT")
      ) {
        displayMessage = "Authentication error. Please sign in again.";
      } else if (
        errorMessage.includes("permission") ||
        errorMessage.includes("RLS")
      ) {
        displayMessage = "You don't have permission to create a family.";
      } else if (
        errorMessage.includes("network") ||
        errorMessage.includes("fetch")
      ) {
        displayMessage =
          "Network error. Please check your connection and try again.";
      } else if (errorMessage === "Unknown error occurred") {
        displayMessage =
          "An unexpected error occurred. Please try again or contact support.";
      } else {
        displayMessage = `Failed to create family: ${errorMessage}`;
      }

      toast({
        title: "Error Creating Family",
        description: displayMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const joinFamily = async (inviteCode: string) => {
    if (!user) throw new Error("User not authenticated");

    setLoading(true);
    try {
      // Find family by invite code
      const { data: family, error: familyError } = await supabase
        .from("fm_households")
        .select("*")
        .eq("invite_code", inviteCode.toUpperCase())
        .eq("is_active", true)
        .single();

      if (familyError) throw familyError;

      // Check if user is already a member
      const { data: existingMember } = await supabase
        .from("fm_members")
        .select("*")
        .eq("user_id", user.id)
        .eq("household_id", family.id)
        .single();

      if (existingMember) {
        throw new Error("You are already a member of this family");
      }

      // Add user as member
      const { error: memberError } = await supabase.from("fm_members").insert({
        user_id: user.id,
        household_id: family.id,
        role: "member" as FamilyRole,
        email: user.email!,
        permissions:
          family.settings.default_member_permissions ||
          getDefaultPermissions("member"),
        is_active: true,
      });

      if (memberError) throw memberError;

      // Reload family data
      await loadUserFamilyData();

      toast({
        title: "Joined Family",
        description: `Successfully joined "${family.name}"!`,
      });
    } catch (err: any) {
      console.error("Error joining family:", err);

      // Enhanced error message extraction
      let errorMessage = "Failed to join family";

      if (err?.message) {
        errorMessage = err.message;
      } else if (err?.error?.message) {
        errorMessage = err.error.message;
      } else if (err?.details) {
        errorMessage = err.details;
      } else if (typeof err === "string") {
        errorMessage = err;
      }

      console.log("Extracted join error message:", errorMessage);
      setError(errorMessage);

      // More specific error handling
      let displayMessage = errorMessage;
      if (errorMessage.includes("relation") || errorMessage.includes("42P01")) {
        displayMessage =
          "Family tables not set up. Please run the database migration first.";
      } else if (
        errorMessage.includes("No rows found") ||
        errorMessage.includes("PGRST116")
      ) {
        displayMessage =
          "Invalid invite code. Please check the code and try again.";
      } else if (errorMessage.includes("already a member")) {
        displayMessage = "You are already a member of this family.";
      } else {
        displayMessage = `Failed to join family: ${errorMessage}`;
      }

      toast({
        title: "Error Joining Family",
        description: displayMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const leaveFamily = async () => {
    if (!user || !currentFamily) return;

    setLoading(true);
    try {
      // Deactivate user's membership
      const { error } = await supabase
        .from("fm_members")
        .update({ is_active: false })
        .eq("user_id", user.id)
        .eq("household_id", currentFamily.id);

      if (error) throw error;

      // Reset family state
      resetFamilyState();

      toast({
        title: "Left Family",
        description: "You have successfully left the family.",
      });
    } catch (err: any) {
      console.error("Error leaving family:", err);
      const errorMessage = extractErrorMessage(err, "Failed to leave family");
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const inviteMember = async (email: string, role: FamilyRole) => {
    if (!user || !currentFamily) return;
    if (!canUserPerformAction("manage_members")) {
      toast({
        title: "Permission Denied",
        description: "You do not have permission to invite members.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Create invite
      const inviteCode = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

      const { error: inviteError } = await supabase.from("fm_invites").insert({
        household_id: currentFamily.id,
        invited_email: email,
        invited_by: user.id,
        role: role,
        invite_code: inviteCode,
        expires_at: expiresAt.toISOString(),
        is_used: false,
      });

      if (inviteError) throw inviteError;

      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email}. Invite code: ${inviteCode}`,
      });
    } catch (err: any) {
      console.error("Error inviting member:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to send invitation",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateMemberRole = async (memberId: string, role: FamilyRole) => {
    if (!canUserPerformAction("manage_members")) {
      toast({
        title: "Permission Denied",
        description: "You do not have permission to update member roles.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_members")
        .update({
          role: role,
          permissions: getDefaultPermissions(role),
        })
        .eq("id", memberId);

      if (error) throw error;

      // Reload family members
      if (currentFamily) {
        await loadFamilyMembers(currentFamily.id);
      }

      toast({
        title: "Role Updated",
        description: "Member role has been updated successfully.",
      });
    } catch (err: any) {
      console.error("Error updating member role:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to update member role",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const removeMember = async (memberId: string) => {
    if (!canUserPerformAction("manage_members")) {
      toast({
        title: "Permission Denied",
        description: "You do not have permission to remove members.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_members")
        .update({ is_active: false })
        .eq("id", memberId);

      if (error) throw error;

      // Reload family members
      if (currentFamily) {
        await loadFamilyMembers(currentFamily.id);
      }

      toast({
        title: "Member Removed",
        description: "Member has been removed from the family.",
      });
    } catch (err: any) {
      console.error("Error removing member:", err);
      const errorMessage = extractErrorMessage(err, "Failed to remove member");
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateFamilySettings = async (settings: Partial<any>) => {
    if (!currentFamily || !canUserPerformAction("manage_members")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_households")
        .update({
          settings: { ...currentFamily.settings, ...settings },
          updated_at: new Date().toISOString(),
        })
        .eq("id", currentFamily.id);

      if (error) throw error;

      // Reload family data
      await loadUserFamilyData();

      toast({
        title: "Settings Updated",
        description: "Family settings have been updated successfully.",
      });
    } catch (err: any) {
      console.error("Error updating family settings:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to update family settings",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Shared budget actions
  const addSharedBudget = async (
    budget: Omit<SharedBudget, "id" | "created_at" | "updated_at">,
  ) => {
    if (!currentFamily || !canUserPerformAction("edit_shared_budget")) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("fm_budgets").insert({
        ...budget,
        household_id: currentFamily.id,
        created_by: user!.id,
      });

      if (error) throw error;

      // Reload shared budgets
      await loadSharedData(currentFamily.id);

      toast({
        title: "Budget Added",
        description: "Shared budget has been created successfully.",
      });
    } catch (err: any) {
      console.error("Error adding shared budget:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to create shared budget",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSharedBudget = async (
    budgetId: string,
    updates: Partial<SharedBudget>,
  ) => {
    if (!canUserPerformAction("edit_shared_budget")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_budgets")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", budgetId);

      if (error) throw error;

      // Reload shared budgets
      if (currentFamily) {
        await loadSharedData(currentFamily.id);
      }

      toast({
        title: "Budget Updated",
        description: "Shared budget has been updated successfully.",
      });
    } catch (err: any) {
      console.error("Error updating shared budget:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to update shared budget",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteSharedBudget = async (budgetId: string) => {
    if (!canUserPerformAction("edit_shared_budget")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_budgets")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq("id", budgetId);

      if (error) throw error;

      // Reload shared budgets
      if (currentFamily) {
        await loadSharedData(currentFamily.id);
      }

      toast({
        title: "Budget Deleted",
        description: "Shared budget has been deleted successfully.",
      });
    } catch (err: any) {
      console.error("Error deleting shared budget:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to delete shared budget",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Shared goal actions (similar pattern)
  const addSharedGoal = async (
    goal: Omit<SharedGoal, "id" | "created_at" | "updated_at">,
  ) => {
    if (!currentFamily || !canUserPerformAction("edit_shared_goals")) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("fm_goals").insert({
        ...goal,
        household_id: currentFamily.id,
        created_by: user!.id,
      });

      if (error) throw error;

      await loadSharedData(currentFamily.id);
      toast({
        title: "Goal Added",
        description: "Shared goal has been created successfully.",
      });
    } catch (err: any) {
      console.error("Error adding shared goal:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to create shared goal",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSharedGoal = async (
    goalId: string,
    updates: Partial<SharedGoal>,
  ) => {
    if (!canUserPerformAction("edit_shared_goals")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_goals")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", goalId);

      if (error) throw error;

      if (currentFamily) {
        await loadSharedData(currentFamily.id);
      }

      toast({
        title: "Goal Updated",
        description: "Shared goal has been updated successfully.",
      });
    } catch (err: any) {
      console.error("Error updating shared goal:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to update shared goal",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteSharedGoal = async (goalId: string) => {
    if (!canUserPerformAction("edit_shared_goals")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_goals")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq("id", goalId);

      if (error) throw error;

      if (currentFamily) {
        await loadSharedData(currentFamily.id);
      }

      toast({
        title: "Goal Deleted",
        description: "Shared goal has been deleted successfully.",
      });
    } catch (err: any) {
      console.error("Error deleting shared goal:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to delete shared goal",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Family expense actions
  const addFamilyExpense = async (
    expense: Omit<FamilyExpense, "id" | "created_at" | "updated_at">,
  ) => {
    if (!currentFamily || !canUserPerformAction("add_family_expenses")) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("fm_expenses").insert({
        ...expense,
        household_id: currentFamily.id,
        paid_by: user!.id,
        is_approved:
          currentFamily.settings.auto_approve_expenses ||
          expense.amount <= currentFamily.settings.expense_approval_limit,
        approved_by: currentFamily.settings.auto_approve_expenses
          ? user!.id
          : undefined,
        approved_at: currentFamily.settings.auto_approve_expenses
          ? new Date().toISOString()
          : undefined,
      });

      if (error) throw error;

      await loadSharedData(currentFamily.id);
      toast({
        title: "Expense Added",
        description: "Family expense has been recorded successfully.",
      });
    } catch (err: any) {
      console.error("Error adding family expense:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to add family expense",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const approveFamilyExpense = async (expenseId: string) => {
    if (!canUserPerformAction("manage_members")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("fm_expenses")
        .update({
          is_approved: true,
          approved_by: user!.id,
          approved_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", expenseId);

      if (error) throw error;

      if (currentFamily) {
        await loadSharedData(currentFamily.id);
      }

      toast({
        title: "Expense Approved",
        description: "Family expense has been approved.",
      });
    } catch (err: any) {
      console.error("Error approving family expense:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to approve family expense",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const settleFamilyExpense = async (expenseId: string, memberId: string) => {
    setLoading(true);
    try {
      // This would involve complex split settlement logic
      // For now, we'll just mark as settled
      const expense = familyExpenses.find((e) => e.id === expenseId);
      if (!expense) return;

      const updatedSplitDetails = expense.split_details.map((split) => {
        if (split.member_id === memberId) {
          return { ...split, is_paid: true, paid_at: new Date().toISOString() };
        }
        return split;
      });

      const { error } = await supabase
        .from("fm_expenses")
        .update({
          split_details: updatedSplitDetails,
          updated_at: new Date().toISOString(),
        })
        .eq("id", expenseId);

      if (error) throw error;

      if (currentFamily) {
        await loadSharedData(currentFamily.id);
      }

      toast({
        title: "Settlement Recorded",
        description: "Expense settlement has been recorded.",
      });
    } catch (err: any) {
      console.error("Error settling family expense:", err);
      const errorMessage = extractErrorMessage(
        err,
        "Failed to settle family expense",
      );
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const canUserPerformAction = (action: string): boolean => {
    if (!familyPermissions) return false;

    switch (action) {
      case "view_shared_budget":
        return familyPermissions.can_view_shared_budget;
      case "edit_shared_budget":
        return familyPermissions.can_edit_shared_budget;
      case "view_shared_goals":
        return familyPermissions.can_view_shared_goals;
      case "edit_shared_goals":
        return familyPermissions.can_edit_shared_goals;
      case "view_family_expenses":
        return familyPermissions.can_view_family_expenses;
      case "add_family_expenses":
        return familyPermissions.can_add_family_expenses;
      case "view_member_data":
        return familyPermissions.can_view_member_data;
      case "manage_members":
        return familyPermissions.can_manage_members;
      default:
        return false;
    }
  };

  const getFilteredDataForUser = () => {
    // This function would filter data based on user permissions
    // For child accounts, it would only return their own data
    if (userFamilyRole === "child") {
      return {
        expenses: familyExpenses.filter((e) => e.paid_by === user?.id),
        goals: sharedGoals.filter((g) =>
          g.contributors.some((c) => c.member_id === user?.id),
        ),
        budgets: [], // Children can't see budgets by default
        loans: familyLoans.filter((l) => l.borrower_id === user?.id),
      };
    }

    return {
      expenses: familyExpenses,
      goals: sharedGoals,
      budgets: sharedBudgets,
      loans: familyLoans,
    };
  };

  const refreshFamilyData = async () => {
    if (currentFamily) {
      await loadSharedData(currentFamily.id);
    }
  };

  const contextValue: FamilyContextType = {
    currentMode,
    setCurrentMode,
    currentFamily,
    familyMembers,
    userFamilyRole,
    familyPermissions,
    sharedBudgets,
    sharedGoals,
    familyExpenses,
    familyLoans,
    loading,
    error,

    createFamily,
    joinFamily,
    leaveFamily,
    inviteMember,
    updateMemberRole,
    removeMember,
    updateFamilySettings,

    addSharedBudget,
    updateSharedBudget,
    deleteSharedBudget,

    addSharedGoal,
    updateSharedGoal,
    deleteSharedGoal,

    addFamilyExpense,
    approveFamilyExpense,
    settleFamilyExpense,

    canUserPerformAction,
    getFilteredDataForUser,
    refreshFamilyData,
  };

  return (
    <FamilyContext.Provider value={contextValue}>
      {children}
    </FamilyContext.Provider>
  );
};
