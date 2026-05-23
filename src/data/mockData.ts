import { addDays, subDays, format } from 'date-fns';

const currentDate = new Date();
const userId = 'demo-user-id';

// Helper function to generate random dates within a range
const randomDateInPast = (daysBack: number) => {
  const date = subDays(currentDate, Math.floor(Math.random() * daysBack));
  return format(date, 'yyyy-MM-dd');
};

const randomDateInFuture = (daysAhead: number) => {
  const date = addDays(currentDate, Math.floor(Math.random() * daysAhead));
  return format(date, 'yyyy-MM-dd');
};

// Expense Categories
export const mockExpenseCategories = [
  { id: 'cat-food', name: 'Food & Dining', icon: '🍽️', color: '#ff6b6b', budget: 8000, monthly_budget: 8000, created_at: '2024-01-01' },
  { id: 'cat-transport', name: 'Transportation', icon: '🚗', color: '#4ecdc4', budget: 4000, monthly_budget: 4000, created_at: '2024-01-01' },
  { id: 'cat-shopping', name: 'Shopping', icon: '🛍️', color: '#45b7d1', budget: 6000, monthly_budget: 6000, created_at: '2024-01-01' },
  { id: 'cat-bills', name: 'Bills & Utilities', icon: '⚡', color: '#96ceb4', budget: 5000, monthly_budget: 5000, created_at: '2024-01-01' },
  { id: 'cat-entertainment', name: 'Entertainment', icon: '🎬', color: '#ffeaa7', budget: 3000, monthly_budget: 3000, created_at: '2024-01-01' },
  { id: 'cat-health', name: 'Healthcare', icon: '🏥', color: '#fd79a8', budget: 4000, monthly_budget: 4000, created_at: '2024-01-01' },
  { id: 'cat-education', name: 'Education', icon: '📚', color: '#a29bfe', budget: 2000, monthly_budget: 2000, created_at: '2024-01-01' },
  { id: 'cat-travel', name: 'Travel', icon: '✈️', color: '#fd79a8', budget: 10000, monthly_budget: 10000, created_at: '2024-01-01' },
];

// Money Sources
export const mockMoneySources = [
  {
    id: 'source-savings',
    name: 'Savings Account',
    type: 'bank',
    current_balance: 125000,
    icon: '🏦',
    color: '#2ecc71',
    include_in_total: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01'
  },
  {
    id: 'source-checking',
    name: 'Checking Account',
    type: 'bank',
    current_balance: 45000,
    icon: '💳',
    color: '#3498db',
    include_in_total: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01'
  },
  {
    id: 'source-cash',
    name: 'Cash',
    type: 'cash',
    current_balance: 5000,
    icon: '💵',
    color: '#f39c12',
    include_in_total: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01'
  },
  {
    id: 'source-fd',
    name: 'Fixed Deposit',
    type: 'investment',
    current_balance: 200000,
    icon: '🏛️',
    color: '#9b59b6',
    include_in_total: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01'
  }
];

// User Balance
export const mockUserBalance = {
  id: 'balance-1',
  user_id: userId,
  initial_balance: 300000,
  current_balance: 375000,
  created_at: '2024-01-01',
  updated_at: format(currentDate, 'yyyy-MM-dd')
};

// Savings Goals
export const mockSavingsGoals = [
  {
    id: 'goal-1',
    name: 'Emergency Fund',
    target_amount: 500000,
    saved_amount: 325000,
    icon: '🚨',
    color: '#e74c3c',
    user_id: userId,
    created_at: '2024-01-01'
  },
  {
    id: 'goal-2',
    name: 'Dream Vacation',
    target_amount: 150000,
    saved_amount: 85000,
    icon: '🏝️',
    color: '#3498db',
    user_id: userId,
    created_at: '2024-01-15'
  },
  {
    id: 'goal-3',
    name: 'New Laptop',
    target_amount: 80000,
    saved_amount: 45000,
    icon: '💻',
    color: '#34495e',
    user_id: userId,
    created_at: '2024-02-01'
  },
  {
    id: 'goal-4',
    name: 'Car Down Payment',
    target_amount: 300000,
    saved_amount: 120000,
    icon: '🚗',
    color: '#e67e22',
    user_id: userId,
    created_at: '2024-01-20'
  }
];

// Budgets
const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

export const mockBudgets = [
  {
    id: 'budget-1',
    name: 'Monthly Food Budget',
    amount: 8000,
    budget_type: 'category',
    category_id: 'cat-food',
    start_date: format(startOfMonth, 'yyyy-MM-dd'),
    end_date: format(endOfMonth, 'yyyy-MM-dd'),
    period: 'monthly',
    is_active: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    alert_thresholds: [75, 90]
  },
  {
    id: 'budget-2',
    name: 'Transportation Budget',
    amount: 4000,
    budget_type: 'category',
    category_id: 'cat-transport',
    start_date: format(startOfMonth, 'yyyy-MM-dd'),
    end_date: format(endOfMonth, 'yyyy-MM-dd'),
    period: 'monthly',
    is_active: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    alert_thresholds: [80, 95]
  },
  {
    id: 'budget-3',
    name: 'Entertainment Budget',
    amount: 3000,
    budget_type: 'category',
    category_id: 'cat-entertainment',
    start_date: format(startOfMonth, 'yyyy-MM-dd'),
    end_date: format(endOfMonth, 'yyyy-MM-dd'),
    period: 'monthly',
    is_active: true,
    user_id: userId,
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    alert_thresholds: [70, 90]
  }
];

// Generate realistic expenses for the last 60 days
export const mockExpenses = [
  // Recent expenses (last 7 days)
  { id: 'exp-1', description: 'Grocery Shopping - Reliance Fresh', amount: 2500, category_id: 'cat-food', date: randomDateInPast(7), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['grocery', 'monthly'] },
  { id: 'exp-2', description: 'Uber Ride to Office', amount: 350, category_id: 'cat-transport', date: randomDateInPast(7), user_id: userId, type: 'expense', source_id: 'source-cash', tags: ['commute'] },
  { id: 'exp-3', description: 'Coffee with Friends', amount: 450, category_id: 'cat-food', date: randomDateInPast(7), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['social'] },
  { id: 'exp-4', description: 'Movie Tickets - Avengers', amount: 800, category_id: 'cat-entertainment', date: randomDateInPast(7), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['movies'] },
  { id: 'exp-5', description: 'Electricity Bill', amount: 2200, category_id: 'cat-bills', date: randomDateInPast(7), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['utility', 'monthly'] },
  
  // Last 30 days
  { id: 'exp-6', description: 'Shopping - Amazon', amount: 3500, category_id: 'cat-shopping', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['online'] },
  { id: 'exp-7', description: 'Petrol Fill-up', amount: 3000, category_id: 'cat-transport', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['fuel'] },
  { id: 'exp-8', description: 'Doctor Consultation', amount: 1500, category_id: 'cat-health', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-savings', tags: ['health'] },
  { id: 'exp-9', description: 'Internet Bill', amount: 1800, category_id: 'cat-bills', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['utility', 'monthly'] },
  { id: 'exp-10', description: 'Restaurant Dinner', amount: 2200, category_id: 'cat-food', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['dining'] },
  { id: 'exp-11', description: 'Online Course - Udemy', amount: 1200, category_id: 'cat-education', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['learning'] },
  { id: 'exp-12', description: 'Gym Membership', amount: 2000, category_id: 'cat-health', date: randomDateInPast(30), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['fitness', 'monthly'] },
  
  // Older expenses (30-60 days)
  { id: 'exp-13', description: 'Flight Booking - Mumbai', amount: 8500, category_id: 'cat-travel', date: randomDateInPast(60), user_id: userId, type: 'expense', source_id: 'source-savings', tags: ['travel', 'flight'] },
  { id: 'exp-14', description: 'Hotel Stay - 2 nights', amount: 12000, category_id: 'cat-travel', date: randomDateInPast(60), user_id: userId, type: 'expense', source_id: 'source-savings', tags: ['travel', 'hotel'] },
  { id: 'exp-15', description: 'Mobile Recharge', amount: 599, category_id: 'cat-bills', date: randomDateInPast(60), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['utility'] },
  { id: 'exp-16', description: 'Book Purchase', amount: 1500, category_id: 'cat-education', date: randomDateInPast(60), user_id: userId, type: 'expense', source_id: 'source-checking', tags: ['books'] },
  { id: 'exp-17', description: 'Salary Credit', amount: 75000, category_id: 'cat-food', date: randomDateInPast(30), user_id: userId, type: 'income', source_id: 'source-checking', tags: ['salary'] },
  { id: 'exp-18', description: 'Freelance Payment', amount: 15000, category_id: 'cat-food', date: randomDateInPast(15), user_id: userId, type: 'income', source_id: 'source-checking', tags: ['freelance'] },
];

// Loans
export const mockLoans = [
  {
    id: 'loan-1',
    name: 'Home Loan',
    principal_amount: 2500000,
    interest_rate: 8.5,
    tenure_months: 240,
    emi_amount: 25000,
    emi_date: 15,
    start_date: '2023-06-15',
    status: 'active',
    user_id: userId,
    source_id: 'source-checking',
    remaining_principal: 2350000,
    total_interest_amount: 2500000,
    total_payable_amount: 5000000,
    reminder_enabled: true,
    last_payment_date: format(subDays(currentDate, 15), 'yyyy-MM-dd'),
    created_at: '2023-06-15',
    updated_at: format(currentDate, 'yyyy-MM-dd')
  },
  {
    id: 'loan-2',
    name: 'Car Loan',
    principal_amount: 800000,
    interest_rate: 7.2,
    tenure_months: 60,
    emi_amount: 16000,
    emi_date: 5,
    start_date: '2024-01-05',
    status: 'active',
    user_id: userId,
    source_id: 'source-checking',
    remaining_principal: 750000,
    total_interest_amount: 160000,
    total_payable_amount: 960000,
    reminder_enabled: true,
    last_payment_date: format(subDays(currentDate, 5), 'yyyy-MM-dd'),
    created_at: '2024-01-05',
    updated_at: format(currentDate, 'yyyy-MM-dd')
  }
];

// Loan Transactions
export const mockLoanTransactions = [
  {
    id: 'loan-trans-1',
    loan_id: 'loan-1',
    amount: 25000,
    type: 'emi',
    transaction_date: format(subDays(currentDate, 15), 'yyyy-MM-dd'),
    principal_paid: 15000,
    interest_paid: 10000,
    remaining_balance: 2350000,
    note: 'Monthly EMI payment',
    created_at: format(subDays(currentDate, 15), 'yyyy-MM-dd')
  },
  {
    id: 'loan-trans-2',
    loan_id: 'loan-2',
    amount: 16000,
    type: 'emi',
    transaction_date: format(subDays(currentDate, 5), 'yyyy-MM-dd'),
    principal_paid: 11000,
    interest_paid: 5000,
    remaining_balance: 750000,
    note: 'Monthly EMI payment',
    created_at: format(subDays(currentDate, 5), 'yyyy-MM-dd')
  }
];

// Money Circle Balance
export const mockMoneyCircleBalance = {
  id: 'mc-balance-1',
  user_id: userId,
  current_balance: 7500,
  total_given: 25000,
  total_received: 32500,
  created_at: '2024-01-01',
  updated_at: format(currentDate, 'yyyy-MM-dd')
};

// Money Circle Transactions
export const mockMoneyCircleTransactions = [
  {
    id: 'mc-1',
    person_name: 'Rahul Sharma',
    amount: 5000,
    transaction_type: 'given',
    status: 'pending',
    transaction_date: format(subDays(currentDate, 10), 'yyyy-MM-dd'),
    due_date: format(addDays(currentDate, 5), 'yyyy-MM-dd'),
    notes: 'Emergency loan for medical expenses',
    user_id: userId,
    created_at: format(subDays(currentDate, 10), 'yyyy-MM-dd'),
    updated_at: format(subDays(currentDate, 10), 'yyyy-MM-dd')
  },
  {
    id: 'mc-2',
    person_name: 'Priya Patel',
    amount: 3000,
    transaction_type: 'received',
    status: 'settled',
    transaction_date: format(subDays(currentDate, 20), 'yyyy-MM-dd'),
    settled_date: format(subDays(currentDate, 5), 'yyyy-MM-dd'),
    notes: 'Dinner party expense split',
    user_id: userId,
    created_at: format(subDays(currentDate, 20), 'yyyy-MM-dd'),
    updated_at: format(subDays(currentDate, 5), 'yyyy-MM-dd')
  },
  {
    id: 'mc-3',
    person_name: 'Amit Kumar',
    amount: 2000,
    transaction_type: 'given',
    status: 'settled',
    transaction_date: format(subDays(currentDate, 30), 'yyyy-MM-dd'),
    settled_date: format(subDays(currentDate, 15), 'yyyy-MM-dd'),
    notes: 'Movie tickets advance',
    user_id: userId,
    created_at: format(subDays(currentDate, 30), 'yyyy-MM-dd'),
    updated_at: format(subDays(currentDate, 15), 'yyyy-MM-dd')
  },
  {
    id: 'mc-4',
    person_name: 'Sneha Gupta',
    amount: 7500,
    transaction_type: 'received',
    status: 'pending',
    transaction_date: format(subDays(currentDate, 5), 'yyyy-MM-dd'),
    due_date: format(addDays(currentDate, 10), 'yyyy-MM-dd'),
    notes: 'Trip expense settlement',
    user_id: userId,
    created_at: format(subDays(currentDate, 5), 'yyyy-MM-dd'),
    updated_at: format(subDays(currentDate, 5), 'yyyy-MM-dd')
  }
];

// Expense Shortcuts
export const mockExpenseShortcuts = [
  {
    id: 'shortcut-1',
    name: 'Morning Coffee',
    amount: 150,
    category_id: 'cat-food',
    icon: '☕',
    position: 1,
    user_id: userId,
    created_at: '2024-01-01'
  },
  {
    id: 'shortcut-2',
    name: 'Lunch',
    amount: 300,
    category_id: 'cat-food',
    icon: '🍽️',
    position: 2,
    user_id: userId,
    created_at: '2024-01-01'
  },
  {
    id: 'shortcut-3',
    name: 'Uber Ride',
    amount: 200,
    category_id: 'cat-transport',
    icon: '🚗',
    position: 3,
    user_id: userId,
    created_at: '2024-01-01'
  },
  {
    id: 'shortcut-4',
    name: 'Petrol',
    amount: 2000,
    category_id: 'cat-transport',
    icon: '⛽',
    position: 4,
    user_id: userId,
    created_at: '2024-01-01'
  }
];

// Notifications
export const mockNotifications = [
  {
    id: 'notif-1',
    title: 'EMI Due Tomorrow',
    message: 'Your home loan EMI of ₹25,000 is due tomorrow (15th)',
    type: 'emi_reminder',
    is_read: false,
    related_id: 'loan-1',
    user_id: userId,
    created_at: format(currentDate, 'yyyy-MM-dd'),
    scheduled_for: format(addDays(currentDate, 1), 'yyyy-MM-dd')
  },
  {
    id: 'notif-2',
    title: 'Budget Alert',
    message: 'You have spent 85% of your monthly food budget',
    type: 'budget_alert',
    is_read: false,
    related_id: 'budget-1',
    user_id: userId,
    created_at: format(subDays(currentDate, 1), 'yyyy-MM-dd')
  },
  {
    id: 'notif-3',
    title: 'Money Received',
    message: 'Priya Patel settled ₹3,000 for dinner party expenses',
    type: 'money_circle',
    is_read: true,
    related_id: 'mc-2',
    user_id: userId,
    created_at: format(subDays(currentDate, 5), 'yyyy-MM-dd')
  }
];

// Goal Transactions
export const mockGoalTransactions = [
  {
    id: 'goal-trans-1',
    goal_id: 'goal-1',
    amount: 25000,
    type: 'deposit',
    date: format(subDays(currentDate, 7), 'yyyy-MM-dd'),
    note: 'Monthly salary savings'
  },
  {
    id: 'goal-trans-2',
    goal_id: 'goal-2',
    amount: 15000,
    type: 'deposit',
    date: format(subDays(currentDate, 14), 'yyyy-MM-dd'),
    note: 'Vacation fund'
  },
  {
    id: 'goal-trans-3',
    goal_id: 'goal-3',
    amount: 10000,
    type: 'deposit',
    date: format(subDays(currentDate, 21), 'yyyy-MM-dd'),
    note: 'Laptop savings'
  }
];

// Export all mock data in a single object for easy access
export const mockData = {
  user: {
    id: userId,
    email: 'demo@example.com',
    full_name: 'Demo User'
  },
  expenseCategories: mockExpenseCategories,
  moneySources: mockMoneySources,
  userBalance: mockUserBalance,
  savingsGoals: mockSavingsGoals,
  budgets: mockBudgets,
  expenses: mockExpenses,
  loans: mockLoans,
  loanTransactions: mockLoanTransactions,
  moneyCircleBalance: mockMoneyCircleBalance,
  moneyCircleTransactions: mockMoneyCircleTransactions,
  expenseShortcuts: mockExpenseShortcuts,
  notifications: mockNotifications,
  goalTransactions: mockGoalTransactions
};
