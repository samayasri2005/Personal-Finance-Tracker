import { useState, useMemo } from "react";
import {
  Plus,
  Calendar,
  TrendingDown,
  TrendingUp,
  Filter,
  PieChart,
  List,
  Search,
  Download,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Expense,
  ExpenseCategory,
  ExpenseShortcut,
  ExternalTransaction,
  CategoryBudget,
  MoneySource,
} from "@/types/financial";
import AddExpenseDialog from "./AddExpenseDialog";
import ExpenseChart from "./ExpenseChart";
import ExpenseShortcuts from "./ExpenseShortcuts";
import ReviewLogsSection from "./ReviewLogsSection";
import BudgetProgressCard from "./BudgetProgressCard";
import BudgetStatusBar from "./BudgetStatusBar";
import TransactionCalendar from "./TransactionCalendar";
import FinancialSummaryCards from "./FinancialSummaryCards";
import DefaultIncomeSourceDialog from "./DefaultIncomeSourceDialog";
import { useBudgets } from "@/hooks/useBudgets";
import { User } from "@supabase/supabase-js";

interface ExpenseTrackerProps {
  expenses: Expense[];
  categories: ExpenseCategory[];
  shortcuts: ExpenseShortcut[];
  externalTransactions?: ExternalTransaction[];
  categoryBudgets?: CategoryBudget[];
  moneySources?: MoneySource[];
  user?: User | null;
  onAddExpense: (expense: Omit<Expense, "id" | "date">) => void;
  onDeleteExpense: (id: string) => void;
  onAddShortcut: (shortcut: Omit<ExpenseShortcut, "id" | "createdAt">) => void;
  onEditShortcut: (
    id: string,
    shortcut: Omit<ExpenseShortcut, "id" | "createdAt">,
  ) => void;
  onDeleteShortcut: (id: string) => void;
  onReorderShortcuts: (shortcuts: ExpenseShortcut[]) => void;
  onMarkExternalTransactionAsReviewed?: (id: string) => Promise<void>;
  onNavigateToBudgets?: () => void;
}

const ExpenseTracker = ({
  expenses,
  categories,
  shortcuts,
  externalTransactions = [],
  categoryBudgets = [],
  moneySources = [],
  user,
  onAddExpense,
  onDeleteExpense,
  onAddShortcut,
  onEditShortcut,
  onDeleteShortcut,
  onReorderShortcuts,
  onMarkExternalTransactionAsReviewed,
  onNavigateToBudgets,
}: ExpenseTrackerProps) => {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Budget tracking
  const { budgetProgress } = useBudgets(user, expenses);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<"all" | "credit" | "debit">(
    "all",
  );
  const [viewMode, setViewMode] = useState<"list" | "chart" | "calendar">(
    "list",
  );
  const [timeFilter, setTimeFilter] = useState<
    "today" | "week" | "month" | "all"
  >("month");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [defaultIncomeSourceId, setDefaultIncomeSourceId] = useState<
    string | null
  >(localStorage.getItem("defaultIncomeSourceId"));
  const [isDefaultSourceDialogOpen, setIsDefaultSourceDialogOpen] =
    useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleSetDefaultSource = (sourceId: string) => {
    setDefaultIncomeSourceId(sourceId);
    localStorage.setItem("defaultIncomeSourceId", sourceId);
  };

  const handleUseShortcut = (shortcut: ExpenseShortcut) => {
    const expense = {
      amount: shortcut.amount,
      description: shortcut.name,
      category: shortcut.category,
      tags: [],
      type: shortcut.type,
      sourceId: defaultIncomeSourceId || undefined,
    };
    onAddExpense(expense);
  };

  const filteredExpenses = useMemo(() => {
    let filtered = expenses;

    // Filter by time
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(
      startOfDay.getTime() - startOfDay.getDay() * 24 * 60 * 60 * 1000,
    );
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    switch (timeFilter) {
      case "today":
        filtered = filtered.filter(
          (expense) => new Date(expense.date) >= startOfDay,
        );
        break;
      case "week":
        filtered = filtered.filter(
          (expense) => new Date(expense.date) >= startOfWeek,
        );
        break;
      case "month":
        filtered = filtered.filter(
          (expense) => new Date(expense.date) >= startOfMonth,
        );
        break;
    }

    // Filter by selected date from calendar
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split("T")[0];
      filtered = filtered.filter(
        (expense) => expense.date.split("T")[0] === dateStr,
      );
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(
        (expense) => expense.category.id === selectedCategory,
      );
    }

    // Filter by source
    if (selectedSource) {
      filtered = filtered.filter(
        (expense) => expense.sourceId === selectedSource,
      );
    }

    // Filter by type
    if (selectedType !== "all") {
      filtered = filtered.filter((expense) => expense.type === selectedType);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (expense) =>
          expense.description.toLowerCase().includes(query) ||
          expense.category.name.toLowerCase().includes(query) ||
          expense.tags?.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    return filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [
    expenses,
    timeFilter,
    selectedCategory,
    selectedSource,
    selectedType,
    searchQuery,
    selectedDate,
  ]);

  const expensesByCategory = useMemo(() => {
    const grouped = filteredExpenses.reduce(
      (acc, expense) => {
        const categoryId = expense.category.id;
        if (!acc[categoryId]) {
          acc[categoryId] = {
            category: expense.category,
            income: 0,
            expenses: 0,
            count: 0,
          };
        }
        if (expense.type === "credit") {
          acc[categoryId].income += expense.amount;
        } else {
          acc[categoryId].expenses += expense.amount;
        }
        acc[categoryId].count += 1;
        return acc;
      },
      {} as Record<
        string,
        {
          category: ExpenseCategory;
          income: number;
          expenses: number;
          count: number;
        }
      >,
    );

    return Object.values(grouped).sort(
      (a, b) => b.income + b.expenses - (a.income + a.expenses),
    );
  }, [filteredExpenses]);

  const handleExportCSV = () => {
    const csvData = [
      ["Date", "Description", "Category", "Amount", "Type", "Source", "Tags"],
      ...filteredExpenses.map((expense) => [
        expense.date,
        expense.description,
        expense.category.name,
        expense.amount,
        expense.type,
        moneySources.find((s) => s.id === expense.sourceId)?.name || "",
        expense.tags?.join("; ") || "",
      ]),
    ];

    const csvContent = csvData.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Money Tracker</h2>
          <p className="text-gray-600">Track your income and expenses</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDefaultSourceDialogOpen(true)}
          >
            <Settings className="w-4 h-4 mr-2" />
            Default Source
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="w-4 h-4 mr-2" />
            List
          </Button>
          <Button
            variant={viewMode === "calendar" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("calendar")}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Calendar
          </Button>
          <Button
            variant={viewMode === "chart" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("chart")}
          >
            <PieChart className="w-4 h-4 mr-2" />
            Charts
          </Button>
          <Button onClick={handleExportCSV} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            onClick={() => setIsAddExpenseOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Review Logs Section */}
      {onMarkExternalTransactionAsReviewed && (
        <ReviewLogsSection
          externalTransactions={externalTransactions}
          onMarkAsReviewed={onMarkExternalTransactionAsReviewed}
        />
      )}

      {/* Shortcuts Panel */}
      <ExpenseShortcuts
        shortcuts={shortcuts}
        categories={categories}
        onAddShortcut={onAddShortcut}
        onEditShortcut={onEditShortcut}
        onDeleteShortcut={onDeleteShortcut}
        onUseShortcut={handleUseShortcut}
        onReorderShortcuts={onReorderShortcuts}
      />

      {/* Budget Status */}
      {onNavigateToBudgets && (
        <BudgetStatusBar
          budgetProgress={budgetProgress}
          onNavigateToBudgets={onNavigateToBudgets}
        />
      )}

      {/* Expense-specific Summary */}
      <FinancialSummaryCards
        mode="expenses"
        expenses={filteredExpenses}
        timeFilter={timeFilter}
      />

      {/* Search and Filters */}
      {viewMode !== "calendar" && (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Time Filter */}
          <div className="flex gap-2 flex-wrap">
            {[
              { key: "today", label: "Today" },
              { key: "week", label: "This Week" },
              { key: "month", label: "This Month" },
              { key: "all", label: "All Time" },
            ].map(({ key, label }) => (
              <Button
                key={key}
                variant={timeFilter === key ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeFilter(key as any)}
              >
                {label}
              </Button>
            ))}
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Type Filter */}
            <Select
              value={selectedType}
              onValueChange={(value: any) => setSelectedType(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="credit">Income Only</SelectItem>
                <SelectItem value="debit">Expenses Only</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select
              value={selectedCategory || "all_categories"}
              onValueChange={(value) =>
                setSelectedCategory(value === "all_categories" ? null : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all_categories">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <span className="flex items-center gap-2">
                      <span>{category.icon}</span>
                      {category.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Source Filter */}
            <Select
              value={selectedSource || "all_sources"}
              onValueChange={(value) =>
                setSelectedSource(value === "all_sources" ? null : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all_sources">All Sources</SelectItem>
                {moneySources.map((source) => (
                  <SelectItem key={source.id} value={source.id}>
                    {source.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Content */}
      {viewMode === "calendar" ? (
        <TransactionCalendar
          expenses={expenses}
          onDateSelect={setSelectedDate}
        />
      ) : viewMode === "chart" ? (
        <ExpenseChart expenses={filteredExpenses} categories={categories} />
      ) : (
        <div className="space-y-4">
          {/* Category Summary */}
          {expensesByCategory.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Activity by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {expensesByCategory.map(
                    ({ category, income, expenses, count }) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{category.icon}</span>
                          <div>
                            <p className="font-medium text-gray-800">
                              {category.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {count} transactions
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {income > 0 && (
                            <p className="text-sm font-medium text-green-600">
                              +{formatCurrency(income)}
                            </p>
                          )}
                          {expenses > 0 && (
                            <p className="text-sm font-medium text-red-600">
                              -{formatCurrency(expenses)}
                            </p>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Transaction List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredExpenses.length === 0 ? (
                <div className="text-center py-8">
                  <TrendingDown className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    No transactions found for the selected filters
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredExpenses.map((expense) => {
                    const source = moneySources.find(
                      (s) => s.id === expense.sourceId,
                    );
                    return (
                      <div
                        key={expense.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">
                            {expense.category.icon}
                          </span>
                          <div>
                            <p className="font-medium text-gray-800">
                              {expense.description}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="secondary"
                                className={`text-xs ${
                                  expense.type === "credit"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {expense.type === "credit"
                                  ? "Income"
                                  : "Expense"}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {expense.category.name}
                              </Badge>
                              {source && (
                                <Badge variant="outline" className="text-xs">
                                  {source.name}
                                </Badge>
                              )}
                              <span className="text-xs text-gray-500">
                                {new Date(expense.date).toLocaleDateString()}
                              </span>
                            </div>
                            {expense.tags && expense.tags.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {expense.tags.map((tag) => (
                                  <Badge
                                    key={tag}
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-bold ${
                              expense.type === "credit"
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {expense.type === "credit" ? "+" : "-"}
                            {formatCurrency(expense.amount)}
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteExpense(expense.id)}
                            className="text-red-500 hover:text-red-700 mt-1"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <DefaultIncomeSourceDialog
        open={isDefaultSourceDialogOpen}
        onOpenChange={setIsDefaultSourceDialogOpen}
        moneySources={moneySources}
        currentDefaultId={defaultIncomeSourceId || undefined}
        onSetDefault={handleSetDefaultSource}
      />

      <AddExpenseDialog
        open={isAddExpenseOpen}
        onOpenChange={setIsAddExpenseOpen}
        onAddExpense={onAddExpense}
        categories={categories}
        moneySources={moneySources}
      />
    </div>
  );
};

export default ExpenseTracker;
