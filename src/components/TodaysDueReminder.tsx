
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, AlertCircle, Users } from "lucide-react";
import { LendingTransaction } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface TodaysDueReminderProps {
  lendingTransactions: LendingTransaction[];
  onNavigateToMoneyCircle: () => void;
}

const TodaysDueReminder = ({ lendingTransactions, onNavigateToMoneyCircle }: TodaysDueReminderProps) => {
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  // Get today's due transactions
  const todaysDue = lendingTransactions.filter(transaction => {
    if (transaction.status !== 'pending' || !transaction.dueDate) return false;
    return transaction.dueDate === todayStr;
  });

  // Get overdue transactions
  const overdue = lendingTransactions.filter(transaction => {
    if (transaction.status !== 'pending' || !transaction.dueDate) return false;
    return transaction.dueDate < todayStr;
  });

  // Get due soon (within 3 days)
  const dueSoon = lendingTransactions.filter(transaction => {
    if (transaction.status !== 'pending' || !transaction.dueDate) return false;
    const dueDate = new Date(transaction.dueDate);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 3;
  });

  const totalDueAmount = todaysDue.reduce((sum, t) => sum + t.amount, 0);
  const totalOverdueAmount = overdue.reduce((sum, t) => sum + t.amount, 0);

  if (todaysDue.length === 0 && overdue.length === 0 && dueSoon.length === 0) {
    return null;
  }

  return (
    <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50">
      <CardHeader className={`${isMobile ? 'pb-3' : 'pb-4'}`}>
        <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'} flex items-center gap-2`}>
          <Calendar className="w-5 h-5 text-orange-600" />
          Collection Reminders
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Today's Due */}
        {todaysDue.length > 0 && (
          <div className="p-3 bg-orange-100 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-orange-600" />
              <span className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-orange-800`}>
                Due Today ({todaysDue.length})
              </span>
              <Badge variant="secondary" className="bg-orange-200 text-orange-800">
                {formatCurrency(totalDueAmount)}
              </Badge>
            </div>
            <div className={`space-y-2 ${isMobile ? 'text-xs' : 'text-sm'}`}>
              {todaysDue.slice(0, 3).map(transaction => (
                <div key={transaction.id} className="flex justify-between items-center">
                  <span className="font-medium">{transaction.personName}</span>
                  <span className="text-orange-700">{formatCurrency(transaction.amount)}</span>
                </div>
              ))}
              {todaysDue.length > 3 && (
                <div className="text-orange-600 text-center">
                  +{todaysDue.length - 3} more...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Overdue */}
        {overdue.length > 0 && (
          <div className="p-3 bg-red-100 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-red-800`}>
                Overdue ({overdue.length})
              </span>
              <Badge variant="destructive" className="bg-red-200 text-red-800">
                {formatCurrency(totalOverdueAmount)}
              </Badge>
            </div>
            <div className={`space-y-2 ${isMobile ? 'text-xs' : 'text-sm'}`}>
              {overdue.slice(0, 2).map(transaction => (
                <div key={transaction.id} className="flex justify-between items-center">
                  <span className="font-medium">{transaction.personName}</span>
                  <span className="text-red-700">{formatCurrency(transaction.amount)}</span>
                </div>
              ))}
              {overdue.length > 2 && (
                <div className="text-red-600 text-center">
                  +{overdue.length - 2} more...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Due Soon */}
        {dueSoon.length > 0 && (
          <div className="p-3 bg-yellow-100 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-yellow-600" />
              <span className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-yellow-800`}>
                Due Soon ({dueSoon.length})
              </span>
            </div>
            <div className={`space-y-2 ${isMobile ? 'text-xs' : 'text-sm'}`}>
              {dueSoon.slice(0, 2).map(transaction => (
                <div key={transaction.id} className="flex justify-between items-center">
                  <span className="font-medium">{transaction.personName}</span>
                  <div className="text-right">
                    <div className="text-yellow-700">{formatCurrency(transaction.amount)}</div>
                    <div className="text-xs text-yellow-600">
                      {new Date(transaction.dueDate!).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button
          onClick={onNavigateToMoneyCircle}
          className={`w-full bg-orange-600 hover:bg-orange-700 text-white ${isMobile ? 'text-sm py-2' : ''}`}
        >
          <Users className="w-4 h-4 mr-2" />
          View Money Circle
        </Button>
      </CardContent>
    </Card>
  );
};

export default TodaysDueReminder;
