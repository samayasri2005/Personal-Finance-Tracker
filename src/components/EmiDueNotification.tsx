
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, AlertCircle } from "lucide-react";
import { Loan, LoanTransaction } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

interface EmiDueNotificationProps {
  loans: Loan[];
  onMarkEmiPaid: (loanId: string, emiAmount: number) => Promise<void>;
}

const EmiDueNotification = ({ loans, onMarkEmiPaid }: EmiDueNotificationProps) => {
  const [processingLoanIds, setProcessingLoanIds] = useState<string[]>([]);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get today's due EMIs
  const today = new Date();
  const todaysDueEmis = loans.filter(loan => {
    if (loan.status !== 'active') return false;
    const emiDate = new Date(today.getFullYear(), today.getMonth(), loan.emiDate);
    return emiDate.toDateString() === today.toDateString();
  });

  const handleMarkAsPaid = async (loan: Loan) => {
    if (processingLoanIds.includes(loan.id)) return;

    try {
      setProcessingLoanIds(prev => [...prev, loan.id]);
      
      await onMarkEmiPaid(loan.id, loan.emiAmount);
      
      toast({
        title: "EMI Marked as Paid",
        description: `${formatCurrency(loan.emiAmount)} EMI for ${loan.name} has been recorded.`,
      });
    } catch (error) {
      console.error('Error marking EMI as paid:', error);
      toast({
        title: "Error",
        description: "Failed to mark EMI as paid. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingLoanIds(prev => prev.filter(id => id !== loan.id));
    }
  };

  if (todaysDueEmis.length === 0) {
    return null;
  }

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="text-orange-800 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          EMI Due Today ({todaysDueEmis.length} payments)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {todaysDueEmis.map(loan => (
            <div key={loan.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-gray-800">{loan.name}</h4>
                  <Badge variant="outline" className="text-xs">
                    Due Today
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  EMI Amount: <span className="font-semibold text-orange-600">{formatCurrency(loan.emiAmount)}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleMarkAsPaid(loan)}
                  disabled={processingLoanIds.includes(loan.id)}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {processingLoanIds.includes(loan.id) ? (
                    <div className="w-4 h-4 animate-spin border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <CheckCircle className="w-4 h-4 mr-1" />
                  )}
                  Mark as Paid
                </Button>
              </div>
            </div>
          ))}
          <div className="text-xs text-orange-600 mt-2 p-2 bg-orange-100 rounded">
            <AlertCircle className="w-4 h-4 inline mr-1" />
            Marking as paid will automatically record the EMI payment in your loan history.
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmiDueNotification;
