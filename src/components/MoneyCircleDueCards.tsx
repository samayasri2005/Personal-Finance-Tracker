
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { LendingTransaction } from "@/types/financial";

interface MoneyCircleDueCardsProps {
  todaysDuePayments: LendingTransaction[];
  overduePayments: LendingTransaction[];
  upcomingPayments: LendingTransaction[];
  onNavigateToPage: (page: 'lending') => void;
}

const MoneyCircleDueCards = ({
  todaysDuePayments,
  overduePayments,
  upcomingPayments,
  onNavigateToPage
}: MoneyCircleDueCardsProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const today = new Date().toISOString().slice(0, 10);

  if (todaysDuePayments.length === 0 && overduePayments.length === 0 && upcomingPayments.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Today's Due Payments */}
      {todaysDuePayments.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800 flex items-center gap-2">
              💰 Money Circle - Collect Today ({todaysDuePayments.length} payments)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todaysDuePayments.map(payment => (
                <div key={payment.id} className="flex justify-between items-center p-3 bg-white rounded-lg border">
                  <div>
                    <span className="font-medium text-gray-800">{payment.personName}</span>
                    <p className="text-xs text-blue-600">Due today</p>
                  </div>
                  <span className="text-blue-600 font-bold">{formatCurrency(payment.amount)}</span>
                </div>
              ))}
              <Button 
                onClick={() => onNavigateToPage('lending')}
                className="w-full mt-3 bg-blue-600 hover:bg-blue-700"
              >
                View Money Circle
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Overdue Payments */}
      {overduePayments.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Money Circle - Overdue Payments ({overduePayments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overduePayments.slice(0, 3).map(payment => {
                const daysOverdue = Math.floor((new Date(today).getTime() - new Date(payment.dueDate!).getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={payment.id} className="flex justify-between items-center p-3 bg-white rounded-lg border">
                    <div>
                      <span className="font-medium text-gray-800">{payment.personName}</span>
                      <p className="text-xs text-red-600">{daysOverdue} days overdue</p>
                    </div>
                    <span className="text-red-600 font-bold">{formatCurrency(payment.amount)}</span>
                  </div>
                );
              })}
              {overduePayments.length > 3 && (
                <p className="text-sm text-red-600 text-center">
                  +{overduePayments.length - 3} more overdue
                </p>
              )}
              <Button 
                onClick={() => onNavigateToPage('lending')}
                className="w-full mt-3 bg-red-600 hover:bg-red-700"
              >
                Manage Overdue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Payments */}
      {upcomingPayments.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center gap-2">
              ⏰ Money Circle - Due Soon ({upcomingPayments.length} payments)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {upcomingPayments.slice(0, 3).map(payment => {
                const daysUntilDue = Math.ceil((new Date(payment.dueDate!).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={payment.id} className="flex justify-between items-center p-3 bg-white rounded-lg border">
                    <div>
                      <span className="font-medium text-gray-800">{payment.personName}</span>
                      <p className="text-xs text-yellow-600">Due in {daysUntilDue} days</p>
                    </div>
                    <span className="text-yellow-600 font-bold">{formatCurrency(payment.amount)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MoneyCircleDueCards;
