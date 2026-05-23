export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  color: string;
  icon: string;
  userId: string;
  createdAt: string;
  transactions: Transaction[];
}

export interface Transaction {
  id: string;
  goalId: string;
  amount: number;
  type: 'add' | 'withdraw';
  date: string;
  note?: string;
}

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  date: string;
  type: 'debit' | 'credit';
  tags?: string[];
  sourceId?: string;
  isRecurring?: boolean;
  recurringFrequency?: string;
  nextDueDate?: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
  budget?: number;
  monthlyBudget?: number;
}

export interface ExpenseShortcut {
  id: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  icon: string;
  position: number;
  type: 'debit' | 'credit';
  createdAt: string;
}

export interface Shortcut {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  icon: string;
  position: number;
  userId: string;
  createdAt: string;
}

export interface ExternalTransaction {
  id: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  source: string;
  processed: boolean;
  reviewed?: boolean;
  categoryId?: string;
  userId: string;
  createdAt: string;
}

export interface CategoryBudget {
  id: string;
  categoryId: string;
  monthYear: string;
  monthlyLimit: number;
  currentMonthSpending: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LendingTransaction {
  id: string;
  personName: string;
  amount: number;
  type: 'given' | 'received';
  date: string;
  status: 'pending' | 'settled';
  reminderEnabled: boolean;
  settledDate?: string;
  note?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  initialBalance?: number;
}

export interface MoneySource {
  id: string;
  name: string;
  type: 'bank_account' | 'credit_card' | 'digital_wallet' | 'cash' | 'investment';
  currentBalance: number;
  includeInTotal: boolean;
  color: string;
  icon: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface UndoAction {
  id: string;
  userId: string;
  actionType: string;
  actionData: any;
  createdAt: string;
  expiresAt: string;
}

export interface UserBalance {
  id: string;
  userId: string;
  currentBalance: number;
  initialBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface UnifiedBalance {
  currentBalance: number;
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  savingsProgress: number;
  expensesThisMonth: number;
  moneyCircleBalance: number;
}

export interface Loan {
  id: string;
  name: string;
  principalAmount: number;
  downPayment?: number;
  savedAmount: number;
  color: string;
  icon: string;
  userId: string;
  createdAt: string;
  transactions: Transaction[];
  interestRate: number;
  startDate: string;
  emiAmount: number;
  emiDate: number;
  tenureMonths: number;
  emiType: 'no_cost' | 'reducing_interest';
  status: 'active' | 'closed' | 'paused';
  sourceId?: string;
  reminderEnabled: boolean;
  updatedAt: string;
  totalPayableAmount?: number;
  totalInterestAmount?: number;
  remainingPrincipal?: number;
  lastPaymentDate?: string;
}

export interface LoanTransaction {
  id: string;
  loanId: string;
  amount: number;
  transactionDate: string;
  type: 'emi' | 'prepayment' | 'partial_prepayment';
  principalPaid: number;
  interestPaid: number;
  note?: string;
  createdAt: string;
  remainingBalance?: number;
  recalculatedEmi?: number;
  updatedTenure?: number;
}
