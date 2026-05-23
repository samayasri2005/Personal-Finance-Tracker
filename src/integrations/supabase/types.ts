export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      budget_alerts: {
        Row: {
          alert_date: string;
          amount_spent: number;
          budget_amount: number;
          budget_id: string;
          created_at: string;
          id: string;
          is_read: boolean | null;
          threshold_percentage: number;
          user_id: string;
        };
        Insert: {
          alert_date?: string;
          amount_spent: number;
          budget_amount: number;
          budget_id: string;
          created_at?: string;
          id?: string;
          is_read?: boolean | null;
          threshold_percentage: number;
          user_id: string;
        };
        Update: {
          alert_date?: string;
          amount_spent?: number;
          budget_amount?: number;
          budget_id?: string;
          created_at?: string;
          id?: string;
          is_read?: boolean | null;
          threshold_percentage?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "budget_alerts_budget_id_fkey";
            columns: ["budget_id"];
            isOneToOne: false;
            referencedRelation: "budgets";
            referencedColumns: ["id"];
          },
        ];
      };
      budgets: {
        Row: {
          alert_thresholds: Json | null;
          amount: number;
          budget_type: string;
          category_id: string | null;
          created_at: string;
          end_date: string;
          id: string;
          is_active: boolean | null;
          name: string;
          period: string;
          start_date: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          alert_thresholds?: Json | null;
          amount: number;
          budget_type: string;
          category_id?: string | null;
          created_at?: string;
          end_date: string;
          id?: string;
          is_active?: boolean | null;
          name: string;
          period?: string;
          start_date: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          alert_thresholds?: Json | null;
          amount?: number;
          budget_type?: string;
          category_id?: string | null;
          created_at?: string;
          end_date?: string;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          period?: string;
          start_date?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "budgets_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "expense_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      category_budgets: {
        Row: {
          category_id: string;
          created_at: string | null;
          current_month_spending: number | null;
          id: string;
          month_year: string;
          monthly_limit: number;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          category_id: string;
          created_at?: string | null;
          current_month_spending?: number | null;
          id?: string;
          month_year: string;
          monthly_limit: number;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          category_id?: string;
          created_at?: string | null;
          current_month_spending?: number | null;
          id?: string;
          month_year?: string;
          monthly_limit?: number;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "category_budgets_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "expense_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      expense_categories: {
        Row: {
          budget: number | null;
          color: string;
          created_at: string;
          icon: string;
          id: string;
          monthly_budget: number | null;
          name: string;
        };
        Insert: {
          budget?: number | null;
          color: string;
          created_at?: string;
          icon: string;
          id?: string;
          monthly_budget?: number | null;
          name: string;
        };
        Update: {
          budget?: number | null;
          color?: string;
          created_at?: string;
          icon?: string;
          id?: string;
          monthly_budget?: number | null;
          name?: string;
        };
        Relationships: [];
      };
      expense_challenges: {
        Row: {
          category_id: string | null;
          created_at: string | null;
          current_amount: number | null;
          end_date: string;
          id: string;
          name: string;
          start_date: string;
          status: string | null;
          target_amount: number;
          user_id: string;
        };
        Insert: {
          category_id?: string | null;
          created_at?: string | null;
          current_amount?: number | null;
          end_date: string;
          id?: string;
          name: string;
          start_date: string;
          status?: string | null;
          target_amount: number;
          user_id: string;
        };
        Update: {
          category_id?: string | null;
          created_at?: string | null;
          current_amount?: number | null;
          end_date?: string;
          id?: string;
          name?: string;
          start_date?: string;
          status?: string | null;
          target_amount?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expense_challenges_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "expense_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      expense_shortcuts: {
        Row: {
          amount: number;
          category_id: string;
          created_at: string;
          icon: string;
          id: string;
          name: string;
          position: number;
          user_id: string;
        };
        Insert: {
          amount: number;
          category_id: string;
          created_at?: string;
          icon: string;
          id?: string;
          name: string;
          position?: number;
          user_id: string;
        };
        Update: {
          amount?: number;
          category_id?: string;
          created_at?: string;
          icon?: string;
          id?: string;
          name?: string;
          position?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expense_shortcuts_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "expense_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      expenses: {
        Row: {
          amount: number;
          category_id: string;
          date: string;
          description: string;
          id: string;
          is_recurring: boolean | null;
          next_due_date: string | null;
          recurring_frequency: string | null;
          source_id: string | null;
          tags: string[] | null;
          type: string;
          user_id: string;
        };
        Insert: {
          amount: number;
          category_id: string;
          date?: string;
          description: string;
          id?: string;
          is_recurring?: boolean | null;
          next_due_date?: string | null;
          recurring_frequency?: string | null;
          source_id?: string | null;
          tags?: string[] | null;
          type?: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          category_id?: string;
          date?: string;
          description?: string;
          id?: string;
          is_recurring?: boolean | null;
          next_due_date?: string | null;
          recurring_frequency?: string | null;
          source_id?: string | null;
          tags?: string[] | null;
          type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expenses_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "expense_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "expenses_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "money_sources";
            referencedColumns: ["id"];
          },
        ];
      };
      external_transactions: {
        Row: {
          amount: number;
          category_id: string | null;
          created_at: string;
          description: string;
          id: string;
          processed: boolean;
          reviewed: boolean | null;
          source: string | null;
          type: string;
          user_id: string;
        };
        Insert: {
          amount: number;
          category_id?: string | null;
          created_at?: string;
          description: string;
          id?: string;
          processed?: boolean;
          reviewed?: boolean | null;
          source?: string | null;
          type: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          category_id?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          processed?: boolean;
          reviewed?: boolean | null;
          source?: string | null;
          type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "external_transactions_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "expense_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      goal_transactions: {
        Row: {
          amount: number;
          date: string;
          goal_id: string;
          id: string;
          note: string | null;
          type: string;
        };
        Insert: {
          amount: number;
          date?: string;
          goal_id: string;
          id?: string;
          note?: string | null;
          type: string;
        };
        Update: {
          amount?: number;
          date?: string;
          goal_id?: string;
          id?: string;
          note?: string | null;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "goal_transactions_goal_id_fkey";
            columns: ["goal_id"];
            isOneToOne: false;
            referencedRelation: "savings_goals";
            referencedColumns: ["id"];
          },
        ];
      };
      lending_transactions: {
        Row: {
          amount: number;
          created_at: string | null;
          date: string | null;
          description: string | null;
          due_date: string | null;
          id: string;
          interest_rate: number | null;
          lending_date: string | null;
          note: string | null;
          person_name: string;
          reminder_enabled: boolean | null;
          settled_date: string | null;
          status: string | null;
          type: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          amount: number;
          created_at?: string | null;
          date?: string | null;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          interest_rate?: number | null;
          lending_date?: string | null;
          note?: string | null;
          person_name: string;
          reminder_enabled?: boolean | null;
          settled_date?: string | null;
          status?: string | null;
          type: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string | null;
          date?: string | null;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          interest_rate?: number | null;
          lending_date?: string | null;
          note?: string | null;
          person_name?: string;
          reminder_enabled?: boolean | null;
          settled_date?: string | null;
          status?: string | null;
          type?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      loan_transactions: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          interest_paid: number;
          loan_id: string;
          note: string | null;
          principal_paid: number;
          recalculated_emi: number | null;
          remaining_balance: number | null;
          transaction_date: string;
          type: string;
          updated_tenure: number | null;
        };
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          interest_paid?: number;
          loan_id: string;
          note?: string | null;
          principal_paid?: number;
          recalculated_emi?: number | null;
          remaining_balance?: number | null;
          transaction_date?: string;
          type: string;
          updated_tenure?: number | null;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          interest_paid?: number;
          loan_id?: string;
          note?: string | null;
          principal_paid?: number;
          recalculated_emi?: number | null;
          remaining_balance?: number | null;
          transaction_date?: string;
          type?: string;
          updated_tenure?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "loan_transactions_loan_id_fkey";
            columns: ["loan_id"];
            isOneToOne: false;
            referencedRelation: "loans";
            referencedColumns: ["id"];
          },
        ];
      };
      loans: {
        Row: {
          created_at: string;
          down_payment: number | null;
          emi_amount: number;
          emi_date: number | null;
          emi_type: string | null;
          id: string;
          interest_rate: number;
          last_payment_date: string | null;
          name: string;
          principal_amount: number;
          remaining_principal: number | null;
          reminder_enabled: boolean | null;
          source_id: string | null;
          start_date: string;
          status: string | null;
          tenure_months: number;
          total_interest_amount: number | null;
          total_payable_amount: number | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          down_payment?: number | null;
          emi_amount: number;
          emi_date?: number | null;
          emi_type?: string | null;
          id?: string;
          interest_rate: number;
          last_payment_date?: string | null;
          name: string;
          principal_amount: number;
          remaining_principal?: number | null;
          reminder_enabled?: boolean | null;
          source_id?: string | null;
          start_date: string;
          status?: string | null;
          tenure_months: number;
          total_interest_amount?: number | null;
          total_payable_amount?: number | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          down_payment?: number | null;
          emi_amount?: number;
          emi_date?: number | null;
          emi_type?: string | null;
          id?: string;
          interest_rate?: number;
          last_payment_date?: string | null;
          name?: string;
          principal_amount?: number;
          remaining_principal?: number | null;
          reminder_enabled?: boolean | null;
          source_id?: string | null;
          start_date?: string;
          status?: string | null;
          tenure_months?: number;
          total_interest_amount?: number | null;
          total_payable_amount?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "loans_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "money_sources";
            referencedColumns: ["id"];
          },
        ];
      };
      money_circle_balance: {
        Row: {
          created_at: string;
          current_balance: number;
          id: string;
          total_given: number;
          total_received: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_balance?: number;
          id?: string;
          total_given?: number;
          total_received?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_balance?: number;
          id?: string;
          total_given?: number;
          total_received?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      money_circle_transactions: {
        Row: {
          amount: number;
          created_at: string;
          due_date: string | null;
          id: string;
          notes: string | null;
          person_name: string;
          settled_date: string | null;
          status: string;
          transaction_date: string;
          transaction_type: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          notes?: string | null;
          person_name: string;
          settled_date?: string | null;
          status?: string;
          transaction_date?: string;
          transaction_type: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          notes?: string | null;
          person_name?: string;
          settled_date?: string | null;
          status?: string;
          transaction_date?: string;
          transaction_type?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      money_sources: {
        Row: {
          color: string | null;
          created_at: string | null;
          current_balance: number | null;
          icon: string | null;
          id: string;
          include_in_total: boolean | null;
          name: string;
          type: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          color?: string | null;
          created_at?: string | null;
          current_balance?: number | null;
          icon?: string | null;
          id?: string;
          include_in_total?: boolean | null;
          name: string;
          type: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          color?: string | null;
          created_at?: string | null;
          current_balance?: number | null;
          icon?: string | null;
          id?: string;
          include_in_total?: boolean | null;
          name?: string;
          type?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          created_at: string;
          id: string;
          is_read: boolean | null;
          message: string;
          related_id: string | null;
          scheduled_for: string | null;
          sent_at: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_read?: boolean | null;
          message: string;
          related_id?: string | null;
          scheduled_for?: string | null;
          sent_at?: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_read?: boolean | null;
          message?: string;
          related_id?: string | null;
          scheduled_for?: string | null;
          sent_at?: string | null;
          title?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      savings_goals: {
        Row: {
          color: string;
          created_at: string;
          icon: string;
          id: string;
          name: string;
          saved_amount: number;
          target_amount: number;
          user_id: string;
        };
        Insert: {
          color: string;
          created_at?: string;
          icon: string;
          id?: string;
          name: string;
          saved_amount?: number;
          target_amount: number;
          user_id: string;
        };
        Update: {
          color?: string;
          created_at?: string;
          icon?: string;
          id?: string;
          name?: string;
          saved_amount?: number;
          target_amount?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      undo_actions: {
        Row: {
          action_data: Json;
          action_type: string;
          created_at: string | null;
          expires_at: string | null;
          id: string;
          user_id: string;
        };
        Insert: {
          action_data: Json;
          action_type: string;
          created_at?: string | null;
          expires_at?: string | null;
          id?: string;
          user_id: string;
        };
        Update: {
          action_data?: Json;
          action_type?: string;
          created_at?: string | null;
          expires_at?: string | null;
          id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_balance: {
        Row: {
          created_at: string;
          current_balance: number;
          id: string;
          initial_balance: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_balance?: number;
          id?: string;
          initial_balance?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_balance?: number;
          id?: string;
          initial_balance?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      sms_logs: {
        Row: {
          id: string;
          user_id: string;
          message_text: string;
          received_at: string;
          source: string | null;
          created_at: string;
          processed: boolean | null;
          parsing_error: string | null;
          parsed_data: Json | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          message_text: string;
          received_at: string;
          source?: string | null;
          created_at?: string;
          processed?: boolean | null;
          parsing_error?: string | null;
          parsed_data?: Json | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          message_text?: string;
          received_at?: string;
          source?: string | null;
          created_at?: string;
          processed?: boolean | null;
          parsing_error?: string | null;
          parsed_data?: Json | null;
        };
        Relationships: [];
      };
      sms_transactions: {
        Row: {
          id: string;
          user_id: string;
          sms_log_id: string;
          amount: number;
          transaction_type: string;
          description: string;
          parsed_category: string | null;
          parsed_source: string | null;
          confidence_score: number | null;
          status: string | null;
          reviewed_at: string | null;
          created_at: string;
          expense_id: string | null;
          rejection_reason: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          sms_log_id: string;
          amount: number;
          transaction_type: string;
          description: string;
          parsed_category?: string | null;
          parsed_source?: string | null;
          confidence_score?: number | null;
          status?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          expense_id?: string | null;
          rejection_reason?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          sms_log_id?: string;
          amount?: number;
          transaction_type?: string;
          description?: string;
          parsed_category?: string | null;
          parsed_source?: string | null;
          confidence_score?: number | null;
          status?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          expense_id?: string | null;
          rejection_reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sms_transactions_sms_log_id_fkey";
            columns: ["sms_log_id"];
            isOneToOne: false;
            referencedRelation: "sms_logs";
            referencedColumns: ["id"];
          },
        ];
      };
      user_preferences: {
        Row: {
          created_at: string;
          email_notifications: boolean | null;
          id: string;
          lending_reminders: boolean | null;
          loan_reminders: boolean | null;
          reminder_days_before: number | null;
          sms_auto_process: boolean | null;
          sms_require_review: boolean | null;
          sms_enabled: boolean | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          email_notifications?: boolean | null;
          id?: string;
          lending_reminders?: boolean | null;
          loan_reminders?: boolean | null;
          reminder_days_before?: number | null;
          sms_auto_process?: boolean | null;
          sms_require_review?: boolean | null;
          sms_enabled?: boolean | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          email_notifications?: boolean | null;
          id?: string;
          lending_reminders?: boolean | null;
          loan_reminders?: boolean | null;
          reminder_days_before?: number | null;
          sms_auto_process?: boolean | null;
          sms_require_review?: boolean | null;
          sms_enabled?: boolean | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      calculate_emi: {
        Args: { principal: number; annual_rate: number; tenure_months: number };
        Returns: number;
      };
      calculate_reducing_balance_emi: {
        Args: {
          principal_amount: number;
          annual_interest_rate: number;
          tenure_months: number;
        };
        Returns: number;
      };
      calculate_total_interest: {
        Args: {
          principal_amount: number;
          emi_amount: number;
          tenure_months: number;
        };
        Returns: number;
      };
      cleanup_expired_undo_actions: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      recalculate_loan_after_prepayment: {
        Args: {
          loan_id_param: string;
          prepayment_amount: number;
          recalculation_type?: string;
        };
        Returns: {
          new_emi: number;
          new_tenure: number;
          new_total_interest: number;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
