export interface Budget {
  id: string;
  user_id: string;
  name: string;
  budget_type: "total" | "category";
  category_id?: string;
  amount: number;
  period: "weekly" | "monthly";
  start_date: string;
  end_date: string;
  alert_thresholds: {
    80: boolean;
    90: boolean;
    100: boolean;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetAlert {
  id: string;
  budget_id: string;
  user_id: string;
  threshold_percentage: number;
  amount_spent: number;
  budget_amount: number;
  alert_date: string;
  is_read: boolean;
  created_at: string;
}

export interface BudgetProgress {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  status: "safe" | "warning" | "danger" | "exceeded";
  categoryName?: string;
}

export interface CreateBudgetData {
  name: string;
  budget_type: "total" | "category";
  category_id?: string;
  amount: number;
  period: "weekly" | "monthly";
  alert_thresholds?: {
    80: boolean;
    90: boolean;
    100: boolean;
  };
}
