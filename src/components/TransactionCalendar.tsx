
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Expense } from "@/types/financial";

interface TransactionCalendarProps {
  expenses: Expense[];
  onDateSelect: (date: Date) => void;
}

const TransactionCalendar = ({ expenses, onDateSelect }: TransactionCalendarProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get expenses for a specific date
  const getExpensesForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return expenses.filter(expense => expense.date.split('T')[0] === dateStr);
  };

  // Get total spending for a date
  const getTotalSpendingForDate = (date: Date) => {
    const dayExpenses = getExpensesForDate(date);
    return dayExpenses
      .filter(expense => expense.type === 'debit')
      .reduce((sum, expense) => sum + expense.amount, 0);
  };

  // Get the spending level for styling
  const getSpendingLevel = (amount: number) => {
    if (amount === 0) return 'none';
    if (amount < 500) return 'low';
    if (amount < 1500) return 'medium';
    return 'high';
  };

  // Custom day component to show spending indicators
  const dayComponent = (date: Date) => {
    const spending = getTotalSpendingForDate(date);
    const level = getSpendingLevel(spending);
    const dayExpenses = getExpensesForDate(date);
    
    const baseClasses = "relative w-full h-full flex items-center justify-center";
    let indicatorClasses = "";
    
    switch (level) {
      case 'low':
        indicatorClasses = "bg-green-100 text-green-800";
        break;
      case 'medium':
        indicatorClasses = "bg-yellow-100 text-yellow-800";
        break;
      case 'high':
        indicatorClasses = "bg-red-100 text-red-800";
        break;
      default:
        indicatorClasses = "";
    }

    return (
      <div className={`${baseClasses} ${indicatorClasses} rounded-lg`}>
        <span>{date.getDate()}</span>
        {spending > 0 && (
          <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-current rounded-full opacity-60" />
        )}
      </div>
    );
  };

  const handleDateClick = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      onDateSelect(date);
    }
  };

  const selectedDateExpenses = selectedDate ? getExpensesForDate(selectedDate) : [];
  const selectedDateTotal = selectedDate ? getTotalSpendingForDate(selectedDate) : 0;

  return (
    <div className="space-y-4">
      {/* Calendar Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </Button>
        <h3 className="text-lg font-semibold">
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Expense Calendar</CardTitle>
            <div className="flex gap-2 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-100 rounded" />
                <span>Low (₹0-500)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-yellow-100 rounded" />
                <span>Medium (₹500-1500)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-100 rounded" />
                <span>High (₹1500+)</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateClick}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        {/* Selected Date Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedDate ? selectedDate.toLocaleDateString() : 'Select a Date'}
            </CardTitle>
            {selectedDate && selectedDateTotal > 0 && (
              <p className="text-sm text-gray-600">
                Total spent: {formatCurrency(selectedDateTotal)}
              </p>
            )}
          </CardHeader>
          <CardContent>
            {selectedDateExpenses.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No transactions on this date
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {selectedDateExpenses.map(expense => (
                  <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{expense.category.icon}</span>
                      <div>
                        <p className="font-medium text-gray-800">{expense.description}</p>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${
                              expense.type === 'credit' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {expense.type === 'credit' ? 'Income' : 'Expense'}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {expense.category.name}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <p className={`font-bold ${
                      expense.type === 'credit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {expense.type === 'credit' ? '+' : '-'}{formatCurrency(expense.amount)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TransactionCalendar;
