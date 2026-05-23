
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Expense, ExpenseCategory } from "@/types/financial";

interface ExpenseChartProps {
  expenses: Expense[];
  categories: ExpenseCategory[];
}

const ExpenseChart = ({ expenses, categories }: ExpenseChartProps) => {
  const [chartType, setChartType] = useState<'pie' | 'bar' | 'line'>('pie');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Prepare data for pie chart
  const pieData = categories.map(category => {
    const categoryExpenses = expenses.filter(expense => expense.category.id === category.id);
    const total = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    return {
      name: category.name,
      value: total,
      color: category.color,
      icon: category.icon
    };
  }).filter(item => item.value > 0);

  // Prepare data for bar chart (daily spending)
  const dailyExpenses = expenses.reduce((acc, expense) => {
    const date = new Date(expense.date).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = 0;
    }
    acc[date] += expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.entries(dailyExpenses)
    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
    .slice(-7) // Last 7 days
    .map(([date, amount]) => ({
      date: new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      amount
    }));

  // Prepare data for line chart (cumulative spending)
  const sortedExpenses = [...expenses].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  let cumulative = 0;
  const lineData = sortedExpenses.map(expense => {
    cumulative += expense.amount;
    return {
      date: new Date(expense.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      cumulative
    };
  });

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];

  return (
    <div className="space-y-6">
      {/* Chart Type Selector */}
      <div className="flex gap-2 justify-center">
        <Button
          variant={chartType === 'pie' ? 'default' : 'outline'}
          onClick={() => setChartType('pie')}
          size="sm"
        >
          Category Split
        </Button>
        <Button
          variant={chartType === 'bar' ? 'default' : 'outline'}
          onClick={() => setChartType('bar')}
          size="sm"
        >
          Daily Spending
        </Button>
        <Button
          variant={chartType === 'line' ? 'default' : 'outline'}
          onClick={() => setChartType('line')}
          size="sm"
        >
          Cumulative
        </Button>
      </div>

      {/* Charts */}
      {chartType === 'pie' && (
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {pieData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-lg">{entry.icon}</span>
                        <span className="font-medium">{entry.name}</span>
                      </div>
                      <span className="font-bold">{formatCurrency(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No expense data available for chart
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {chartType === 'bar' && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Spending (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {barData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(value) => `₹${value}`} />
                    <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    <Bar dataKey="amount" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No daily spending data available
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {chartType === 'line' && (
        <Card>
          <CardHeader>
            <CardTitle>Cumulative Spending Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            {lineData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(value) => `₹${value}`} />
                    <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    <Line 
                      type="monotone" 
                      dataKey="cumulative" 
                      stroke="#ef4444" 
                      strokeWidth={3}
                      dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No cumulative spending data available
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ExpenseChart;
