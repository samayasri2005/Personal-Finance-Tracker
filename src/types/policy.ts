export interface PolicyType {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  is_maturity_applicable: boolean;
  created_at: string;
}

export interface Policy {
  id: string;
  user_id: string;
  name: string;
  company_provider: string;
  policy_type_id: string;
  policy_number?: string;

  // Premium details
  premium_amount: number;
  payment_frequency: PaymentFrequency;

  // Dates
  start_date: string;
  next_due_date: string;
  maturity_date?: string;

  // Duration and tenure
  total_tenure_months?: number;

  // Additional details
  nominee_name?: string;
  notes?: string;

  // Maturity tracking
  has_maturity_benefit: boolean;
  estimated_maturity_amount?: number;

  // Status and tracking
  status: PolicyStatus;
  is_active: boolean;
  reminder_enabled: boolean;

  // Calculated fields
  total_premiums_paid: number;
  premiums_remaining?: number;

  created_at: string;
  updated_at: string;

  // Related data
  policy_type?: PolicyType;
  transactions?: PolicyTransaction[];
}

export interface PolicyTransaction {
  id: string;
  policy_id: string;
  user_id: string;

  // Transaction details
  amount: number;
  transaction_date: string;
  payment_method?: string;

  // Transaction type and status
  transaction_type: PolicyTransactionType;
  payment_status: PaymentStatus;

  // Due date tracking
  due_date?: string;
  is_advance_payment: boolean;

  // Additional info
  receipt_number?: string;
  notes?: string;

  created_at: string;
}

export interface PolicyAlert {
  id: string;
  policy_id: string;
  user_id: string;

  alert_type: PolicyAlertType;
  message: string;

  // Scheduling
  scheduled_for: string;
  due_date?: string;

  // Status tracking
  is_read: boolean;
  is_dismissed: boolean;

  created_at: string;

  // Related data
  policy?: Policy;
}

export interface PolicySummary {
  total_active_policies: number;
  premiums_due_this_month: number;
  upcoming_maturities: number;
  overdue_premiums: number;
  total_premiums_paid_this_year: number;
}

export interface PolicyDueInfo {
  policy_id: string;
  policy_name: string;
  company_provider: string;
  premium_amount: number;
  next_due_date: string;
  days_until: number;
  is_overdue: boolean;
}

// Enums
export type PaymentFrequency =
  | "monthly"
  | "quarterly"
  | "half_yearly"
  | "twice"
  | "yearly"
  | "one_time";

export type PolicyStatus = "active" | "matured" | "cancelled" | "lapsed";

export type PolicyTransactionType =
  | "premium"
  | "late_fee"
  | "bonus"
  | "maturity_payout";

export type PaymentStatus = "paid" | "pending" | "missed" | "partial";

export type PolicyAlertType =
  | "premium_due"
  | "premium_overdue"
  | "maturity_approaching"
  | "policy_renewal"
  | "custom_reminder";

// Form interfaces
export interface CreatePolicyInput {
  name: string;
  company_provider: string;
  policy_type_id: string;
  policy_number?: string;
  premium_amount: number;
  payment_frequency: PaymentFrequency;
  start_date: string;
  maturity_date?: string;
  total_tenure_months?: number;
  nominee_name?: string;
  notes?: string;
  has_maturity_benefit: boolean;
  estimated_maturity_amount?: number;
  reminder_enabled: boolean;
}

export interface CreatePolicyTransactionInput {
  policy_id: string;
  amount: number;
  transaction_date: string;
  payment_method?: string;
  transaction_type: PolicyTransactionType;
  payment_status: PaymentStatus;
  due_date?: string;
  is_advance_payment?: boolean;
  receipt_number?: string;
  notes?: string;
}

export interface UpdatePolicyInput extends Partial<CreatePolicyInput> {
  id: string;
}

// Helper interfaces for forms and UI
export interface PolicyFormData {
  name: string;
  company_provider: string;
  policy_type_id: string;
  policy_number: string;
  premium_amount: string;
  payment_frequency: PaymentFrequency;
  start_date: string;
  maturity_date: string;
  total_tenure_months: string;
  nominee_name: string;
  notes: string;
  has_maturity_benefit: boolean;
  estimated_maturity_amount: string;
  reminder_enabled: boolean;
}

export interface PolicyTransactionFormData {
  amount: string;
  transaction_date: string;
  payment_method: string;
  transaction_type: PolicyTransactionType;
  payment_status: PaymentStatus;
  due_date: string;
  is_advance_payment: boolean;
  receipt_number: string;
  notes: string;
}

// Filter and search interfaces
export interface PolicyFilters {
  status?: PolicyStatus[];
  payment_frequency?: PaymentFrequency[];
  policy_type_id?: string[];
  has_maturity_benefit?: boolean;
  is_overdue?: boolean;
  company_provider?: string[];
}

export interface PolicySearchParams {
  query?: string;
  filters?: PolicyFilters;
  sort_by?: "name" | "next_due_date" | "premium_amount" | "created_at";
  sort_order?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

// Dashboard card interfaces
export interface PolicyCardData {
  id: string;
  name: string;
  company_provider: string;
  premium_amount: number;
  next_due_date: string;
  payment_frequency: PaymentFrequency;
  is_overdue: boolean;
  days_until_due: number;
  progress_percentage: number;
  policy_type: PolicyType;
}

export interface MaturityCardData {
  id: string;
  name: string;
  company_provider: string;
  maturity_date: string;
  estimated_maturity_amount: number;
  total_premiums_paid: number;
  months_until_maturity: number;
  expected_returns: number;
}

// Export data interfaces
export interface PolicyExportData {
  policy_name: string;
  company_provider: string;
  policy_type: string;
  policy_number?: string;
  premium_amount: number;
  payment_frequency: string;
  start_date: string;
  next_due_date: string;
  maturity_date?: string;
  nominee_name?: string;
  status: string;
  total_premiums_paid: number;
  has_maturity_benefit: boolean;
  estimated_maturity_amount?: number;
}

export interface PolicyTransactionExportData {
  policy_name: string;
  transaction_date: string;
  amount: number;
  transaction_type: string;
  payment_status: string;
  payment_method?: string;
  receipt_number?: string;
  notes?: string;
}
