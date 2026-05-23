import { useState } from "react";
import { CheckCircle, CreditCard, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loan } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

interface EmiNotificationCardProps {
  loans: Loan[];
  onMarkEmiPaid: (loanId: string, emiAmount: number) => Promise<void>;
  onDismiss?: () => void;
}

const EmiNotificationCard = ({
  loans,
  onMarkEmiPaid,
  onDismiss,
}: EmiNotificationCardProps) => {
  const [processingLoanIds, setProcessingLoanIds] = useState<string[]>([]);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get today's due EMIs
  const today = new Date();
  const todaysDueEmis = loans.filter((loan) => {
    if (loan.status !== "active") return false;
    if (typeof loan.emiDate !== "number") return false;
    const emiDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      loan.emiDate,
    );
    return emiDate.toDateString() === today.toDateString();
  });

  const handleMarkAsPaid = async (loan: Loan) => {
    if (processingLoanIds.includes(loan.id)) return;

    try {
      setProcessingLoanIds((prev) => [...prev, loan.id]);

      await onMarkEmiPaid(loan.id, loan.emiAmount);

      toast({
        title: "EMI Payment Recorded",
        description: `${formatCurrency(loan.emiAmount)} EMI for ${loan.name} has been recorded successfully.`,
      });
    } catch (error) {
      console.error("Error marking EMI as paid:", error);
      toast({
        title: "Error",
        description: "Failed to mark EMI as paid. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingLoanIds((prev) => prev.filter((id) => id !== loan.id));
    }
  };

  if (todaysDueEmis.length === 0) {
    return null;
  }

  return (
    <Alert className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <CreditCard className="h-5 w-5 text-orange-600 mt-0.5" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-semibold text-orange-800">EMI Due Today</h4>
              <Badge
                variant="secondary"
                className="bg-orange-100 text-orange-800"
              >
                {todaysDueEmis.length} payment
                {todaysDueEmis.length !== 1 ? "s" : ""}
              </Badge>
            </div>
            <AlertDescription className="text-orange-700 mb-3">
              You have EMI payments due today. Mark them as paid to update your
              loan records.
            </AlertDescription>

            <div className="space-y-3">
              {todaysDueEmis.map((loan) => (
                <div
                  key={loan.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200"
                >
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-800">{loan.name}</h5>
                    <p className="text-sm text-gray-600">
                      EMI Amount:{" "}
                      <span className="font-semibold text-orange-600">
                        {formatCurrency(loan.emiAmount)}
                      </span>
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">Due today</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleMarkAsPaid(loan)}
                    disabled={processingLoanIds.includes(loan.id)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {processingLoanIds.includes(loan.id) ? (
                      <div className="w-4 h-4 animate-spin border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Mark as Paid
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
        {onDismiss && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onDismiss}
            className="h-6 w-6 text-orange-600 hover:text-orange-800"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    </Alert>
  );
};

export default EmiNotificationCard;
