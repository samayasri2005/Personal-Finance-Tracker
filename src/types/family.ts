export type FamilyRole = "admin" | "member" | "child";

export type FamilyMember = {
  id: string;
  user_id: string;
  household_id: string; // Updated from family_group_id
  role: FamilyRole;
  email: string;
  display_name?: string;
  avatar_url?: string;
  joined_at: string;
  permissions: FamilyPermissions;
  is_active: boolean;
};

export type FamilyGroup = {
  id: string;
  name: string;
  description?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  invite_code: string;
  is_active: boolean;
  settings: FamilyGroupSettings;
};

// Alias for new table name
export type Household = FamilyGroup;

export type FamilyPermissions = {
  can_view_shared_budget: boolean;
  can_edit_shared_budget: boolean;
  can_view_shared_goals: boolean;
  can_edit_shared_goals: boolean;
  can_view_family_expenses: boolean;
  can_add_family_expenses: boolean;
  can_view_member_data: boolean;
  can_manage_members: boolean;
  spending_limit?: number;
  restricted_categories?: string[];
};

export type FamilyGroupSettings = {
  default_member_permissions: FamilyPermissions;
  default_child_permissions: FamilyPermissions;
  privacy_mode: "open" | "restricted" | "private";
  auto_approve_expenses: boolean;
  expense_approval_limit: number;
  child_spending_notifications: boolean;
  family_goal_visibility: "all" | "admins_only" | "members_only";
};

export type SharedBudget = {
  id: string;
  household_id: string; // Updated from family_group_id
  name: string;
  total_amount: number;
  spent_amount: number;
  category_id?: string;
  period: "weekly" | "monthly" | "yearly";
  start_date: string;
  end_date: string;
  contributors: FamilyContribution[];
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type SharedGoal = {
  id: string;
  household_id: string; // Updated from family_group_id
  name: string;
  target_amount: number;
  saved_amount: number;
  target_date?: string;
  icon: string;
  color: string;
  contributors: FamilyContribution[];
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type FamilyContribution = {
  member_id: string;
  contributed_amount: number;
  contribution_percentage: number;
  last_contribution_date?: string;
};

export type FamilyExpense = {
  id: string;
  household_id: string; // Updated from family_group_id
  amount: number;
  description: string;
  category_id: string;
  paid_by: string;
  split_type: "equal" | "percentage" | "fixed" | "paid_by_only";
  split_details: FamilyExpenseSplit[];
  expense_date: string;
  receipt_url?: string;
  tags?: string[];
  is_approved: boolean;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
};

export type FamilyExpenseSplit = {
  member_id: string;
  amount: number;
  percentage?: number;
  is_paid: boolean;
  paid_at?: string;
};

export type FamilyLoan = {
  id: string;
  household_id: string; // Updated from family_group_id
  name: string;
  principal_amount: number;
  interest_rate: number;
  tenure_months: number;
  emi_amount: number;
  remaining_balance: number;
  next_payment_date: string;
  borrower_id: string;
  cosigners: string[];
  loan_type: "family_internal" | "external";
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type FamilyInvite = {
  id: string;
  household_id: string; // Updated from family_group_id
  invited_email: string;
  invited_by: string;
  role: FamilyRole;
  invite_code: string;
  expires_at: string;
  is_used: boolean;
  used_at?: string;
  created_at: string;
};

export type FamilyActivityLog = {
  id: string;
  family_group_id: string;
  user_id: string;
  action_type: string;
  action_description: string;
  entity_id?: string;
  entity_type?: string;
  metadata?: Record<string, any>;
  created_at: string;
};

export type FamilyNotification = {
  id: string;
  family_group_id: string;
  recipient_ids: string[];
  title: string;
  message: string;
  type:
    | "budget_alert"
    | "expense_approval"
    | "goal_milestone"
    | "payment_reminder"
    | "member_activity";
  priority: "low" | "medium" | "high";
  is_read: boolean;
  action_required: boolean;
  action_url?: string;
  expires_at?: string;
  created_at: string;
};

// Context types for family mode
export type FamilyMode = "personal" | "family";

export type FamilyContextType = {
  currentMode: FamilyMode;
  setCurrentMode: (mode: FamilyMode) => void;
  currentFamily: FamilyGroup | null;
  familyMembers: FamilyMember[];
  userFamilyRole: FamilyRole | null;
  familyPermissions: FamilyPermissions | null;
  sharedBudgets: SharedBudget[];
  sharedGoals: SharedGoal[];
  familyExpenses: FamilyExpense[];
  familyLoans: FamilyLoan[];
  loading: boolean;
  error: string | null;

  // Actions
  createFamily: (
    familyData: Omit<
      FamilyGroup,
      "id" | "created_at" | "updated_at" | "invite_code"
    >,
  ) => Promise<void>;
  joinFamily: (inviteCode: string) => Promise<void>;
  leaveFamily: () => Promise<void>;
  inviteMember: (email: string, role: FamilyRole) => Promise<void>;
  updateMemberRole: (memberId: string, role: FamilyRole) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  updateFamilySettings: (
    settings: Partial<FamilyGroupSettings>,
  ) => Promise<void>;

  // Shared data actions
  addSharedBudget: (
    budget: Omit<SharedBudget, "id" | "created_at" | "updated_at">,
  ) => Promise<void>;
  updateSharedBudget: (
    budgetId: string,
    updates: Partial<SharedBudget>,
  ) => Promise<void>;
  deleteSharedBudget: (budgetId: string) => Promise<void>;

  addSharedGoal: (
    goal: Omit<SharedGoal, "id" | "created_at" | "updated_at">,
  ) => Promise<void>;
  updateSharedGoal: (
    goalId: string,
    updates: Partial<SharedGoal>,
  ) => Promise<void>;
  deleteSharedGoal: (goalId: string) => Promise<void>;

  addFamilyExpense: (
    expense: Omit<FamilyExpense, "id" | "created_at" | "updated_at">,
  ) => Promise<void>;
  approveFamilyExpense: (expenseId: string) => Promise<void>;
  settleFamilyExpense: (expenseId: string, memberId: string) => Promise<void>;

  // Utility functions
  canUserPerformAction: (action: string) => boolean;
  getFilteredDataForUser: () => any;
  refreshFamilyData: () => Promise<void>;
};
