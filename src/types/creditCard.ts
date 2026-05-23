export interface CreditCard {
  id: string;
  user_id: string;
  name: string;
  credit_limit: number;
  current_balance: number;
  available_limit: number;
  billing_cycle_start: number; // Day of month (1-31)
  billing_cycle_end: number; // Day of month (1-31)
  payment_due_date: number; // Day of month (1-31)
  minimum_payment: number;
  interest_rate: number;
  last_statement_balance: number;
  last_payment_date?: string;
  last_payment_amount?: number;
  include_in_net_balance: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreditCardTransaction {
  id: string;
  credit_card_id: string;
  user_id: string;
  amount: number;
  description: string;
  category_id?: string;
  transaction_date: string;
  transaction_type: "purchase" | "payment" | "refund" | "fee" | "interest";
  merchant?: string;
  reference_number?: string;
  created_at: string;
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
  scheduled_for?: string;
  created_at: string;
}

export interface CreateCreditCardData {
  name: string;
  credit_limit: number;
  billing_cycle_start: number;
  billing_cycle_end: number;
  payment_due_date: number;
  interest_rate: number;
  include_in_net_balance?: boolean;
}

export interface CreditCardSummary {
  card: CreditCard;
  currentUtilization: number; // Percentage
  nextPaymentDue: Date | null;
  daysUntilDue: number;
  minimumPaymentDue: number;
  status: "current" | "due_soon" | "overdue" | "overlimit";
}
