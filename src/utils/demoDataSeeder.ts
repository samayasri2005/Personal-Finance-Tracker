import { supabase } from "@/integrations/supabase/client";

export const DEMO_USER_ID = "demo-user-fixed-id";

export const seedDemoData = async (userId: string) => {
  try {
    console.log("Starting demo data seeding for user:", userId);

    // First, check if data already exists for this user
    const { data: existingData } = await supabase
      .from("user_balance")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (existingData) {
      console.log("Demo data already exists for this user");
      return;
    }

    // 1. Create expense categories
    const categories = [
      { id: "cat-food", name: "Food & Dining", icon: "🍽️", color: "#ff6b6b" },
      { id: "cat-transport", name: "Transportation", icon: "🚗", color: "#4ecdc4" },
      { id: "cat-shopping", name: "Shopping", icon: "🛍️", color: "#45b7d1" },
      { id: "cat-bills", name: "Bills & Utilities", icon: "⚡", color: "#96ceb4" },
      { id: "cat-entertainment", name: "Entertainment", icon: "🎬", color: "#ffeaa7" },
      { id: "cat-health", name: "Healthcare", icon: "🏥", color: "#fd79a8" },
    ];

    for (const category of categories) {
      await supabase.from("expense_categories").upsert(category, { onConflict: "id" });
    }

    // 2. Create money sources
    const moneySources = [
      {
        id: "source-savings",
        name: "Savings Account",
        type: "bank",
        current_balance: 25000,
        icon: "💰",
        color: "#2ecc71",
        include_in_total: true,
        user_id: userId,
      },
      {
        id: "source-checking",
        name: "Checking Account", 
        type: "bank",
        current_balance: 8500,
        icon: "🏦",
        color: "#3498db",
        include_in_total: true,
        user_id: userId,
      },
      {
        id: "source-cash",
        name: "Cash",
        type: "cash",
        current_balance: 1200,
        icon: "💵",
        color: "#f39c12",
        include_in_total: true,
        user_id: userId,
      },
    ];

    for (const source of moneySources) {
      await supabase.from("money_sources").upsert(source, { onConflict: "id" });
    }

    // 3. Create user balance
    await supabase.from("user_balance").upsert({
      user_id: userId,
      initial_balance: 30000,
      current_balance: 34700,
    }, { onConflict: "user_id" });

    // 4. Create savings goals
    const goals = [
      {
        name: "Emergency Fund",
        target_amount: 50000,
        saved_amount: 15000,
        icon: "🚨",
        color: "#e74c3c",
        user_id: userId,
      },
      {
        name: "Vacation Trip",
        target_amount: 25000,
        saved_amount: 8500,
        icon: "✈️",
        color: "#9b59b6",
        user_id: userId,
      },
      {
        name: "New Laptop",
        target_amount: 80000,
        saved_amount: 25000,
        icon: "💻",
        color: "#34495e",
        user_id: userId,
      },
    ];

    for (const goal of goals) {
      await supabase.from("savings_goals").insert(goal);
    }

    // 5. Create budgets
    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const budgets = [
      {
        name: "Monthly Food Budget",
        amount: 8000,
        budget_type: "category",
        category_id: "cat-food",
        start_date: startOfMonth.toISOString().split('T')[0],
        end_date: endOfMonth.toISOString().split('T')[0],
        period: "monthly",
        is_active: true,
        user_id: userId,
      },
      {
        name: "Transportation Budget",
        amount: 4000,
        budget_type: "category",
        category_id: "cat-transport",
        start_date: startOfMonth.toISOString().split('T')[0],
        end_date: endOfMonth.toISOString().split('T')[0],
        period: "monthly",
        is_active: true,
        user_id: userId,
      },
      {
        name: "Entertainment Budget",
        amount: 3000,
        budget_type: "category",
        category_id: "cat-entertainment",
        start_date: startOfMonth.toISOString().split('T')[0],
        end_date: endOfMonth.toISOString().split('T')[0],
        period: "monthly",
        is_active: true,
        user_id: userId,
      },
    ];

    for (const budget of budgets) {
      await supabase.from("budgets").insert(budget);
    }

    // 6. Create sample expenses (last 30 days)
    const expenses = [];
    const daysBack = 30;
    
    for (let i = 0; i < daysBack; i++) {
      const expenseDate = new Date();
      expenseDate.setDate(expenseDate.getDate() - i);
      
      if (i % 3 === 0) {
        expenses.push({
          description: "Grocery shopping",
          amount: Math.floor(Math.random() * 1500) + 500,
          category_id: "cat-food",
          date: expenseDate.toISOString().split('T')[0],
          user_id: userId,
          type: "expense",
          source_id: "source-checking",
        });
      }
      
      if (i % 5 === 0) {
        expenses.push({
          description: "Uber ride",
          amount: Math.floor(Math.random() * 300) + 100,
          category_id: "cat-transport",
          date: expenseDate.toISOString().split('T')[0],
          user_id: userId,
          type: "expense",
          source_id: "source-cash",
        });
      }
      
      if (i % 7 === 0) {
        expenses.push({
          description: "Movie tickets",
          amount: Math.floor(Math.random() * 800) + 400,
          category_id: "cat-entertainment",
          date: expenseDate.toISOString().split('T')[0],
          user_id: userId,
          type: "expense",
          source_id: "source-savings",
        });
      }
    }

    if (expenses.length > 0) {
      await supabase.from("expenses").insert(expenses);
    }

    // 7. Create a sample loan
    await supabase.from("loans").insert({
      name: "Home Loan",
      principal_amount: 2500000,
      interest_rate: 8.5,
      tenure_months: 240,
      emi_amount: 24000,
      emi_date: 15,
      start_date: "2023-01-15",
      status: "active",
      user_id: userId,
      source_id: "source-checking",
      remaining_principal: 2350000,
    });

    // 8. Create expense shortcuts
    const shortcuts = [
      {
        name: "Coffee",
        amount: 150,
        category_id: "cat-food",
        icon: "☕",
        position: 1,
        user_id: userId,
      },
      {
        name: "Lunch",
        amount: 300,
        category_id: "cat-food",
        icon: "🍽️",
        position: 2,
        user_id: userId,
      },
      {
        name: "Fuel",
        amount: 2000,
        category_id: "cat-transport",
        icon: "⛽",
        position: 3,
        user_id: userId,
      },
    ];

    for (const shortcut of shortcuts) {
      await supabase.from("expense_shortcuts").insert(shortcut);
    }

    // 9. Create money circle balance
    await supabase.from("money_circle_balance").insert({
      user_id: userId,
      current_balance: 2500,
      total_given: 5000,
      total_received: 7500,
    });

    // 10. Create some money circle transactions
    const moneyCircleTransactions = [
      {
        person_name: "John Doe",
        amount: 2000,
        transaction_type: "given",
        status: "pending",
        transaction_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        due_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        notes: "Emergency loan",
        user_id: userId,
      },
      {
        person_name: "Jane Smith",
        amount: 1500,
        transaction_type: "received",
        status: "settled",
        transaction_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        settled_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        notes: "Dinner split payment",
        user_id: userId,
      },
    ];

    for (const transaction of moneyCircleTransactions) {
      await supabase.from("money_circle_transactions").insert(transaction);
    }

    console.log("Demo data seeding completed successfully!");
    return true;
  } catch (error) {
    console.error("Error seeding demo data:", error);
    throw error;
  }
};

// Demo user will be created when someone signs up with demo@example.com
// This function is kept for reference but not used in production
export const createDemoUserOnSignup = async (userId: string) => {
  try {
    console.log("Seeding demo data for new demo user:", userId);
    await seedDemoData(userId);
    return true;
  } catch (error) {
    console.error("Error seeding demo data:", error);
    throw error;
  }
};
