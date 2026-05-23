
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle } from "lucide-react";
import { LendingTransaction } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface DueDateRemindersProps {
  lendingTransactions: LendingTransaction[];
  onNavigateToLending: () => void;
}

const DueDateReminders = ({ lendingTransactions, onNavigateToLending }: DueDateRemindersProps) => {
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getDueDateStatus = (dueDate?: string) => {
    if (!dueDate) return null;
    
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'overdue', text: `${Math.abs(diffDays)} days overdue`, color: 'text-red-600', bgColor: 'bg-red-50 border-red-200' };
    if (diffDays === 0) return { status: 'today', text: 'Due today', color: 'text-orange-600', bgColor: 'bg-orange-50 border-orange-200' };
    if (diffDays <= 3) return { status: 'soon', text: `Due in ${diffDays} days`, color: 'text-yellow-600', bgColor: 'bg-yellow-50 border-yellow-200' };
    return null;
  };

  // Filter transactions that are due soon or overdue
  const urgentTransactions = lendingTransactions.filter(transaction => {
    if (transaction.status !== 'pending') return false;
    const dueDateStatus = getDueDateStatus(transaction.dueDate);
    return dueDateStatus !== null;
  });

  if (urgentTransactions.length === 0) {
    return null;
  }

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow border-orange-200 bg-orange-50"
      onClick={onNavigateToLending}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <AlertTriangle className="w-5 h-5" />
          ⚠️ Lending Reminders
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {urgentTransactions.slice(0, 3).map(transaction => {
          const dueDateStatus = getDueDateStatus(transaction.dueDate);
          if (!dueDateStatus) return null;

          return (
            <div 
              key={transaction.id}
              className={`p-3 rounded-lg border ${dueDateStatus.bgColor}`}
            >
              <div className={`flex ${isMobile ? 'flex-col gap-2' : 'justify-between items-center'}`}>
                <div>
                  <p className="font-semibold text-gray-800">{transaction.personName}</p>
                  <p className={`text-sm font-medium ${dueDateStatus.color}`}>
                    {dueDateStatus.text}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-600">
                    {formatCurrency(transaction.amount)}
                  </p>
                  <Badge variant="outline" className="text-xs">
                    {transaction.status}
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
        
        {urgentTransactions.length > 3 && (
          <p className="text-sm text-gray-600 text-center">
            +{urgentTransactions.length - 3} more due loans
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default DueDateReminders;
