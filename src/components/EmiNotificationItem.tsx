import { useState } from "react";
import { CheckCircle, X, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Notification } from "@/hooks/useNotifications";
import { Loan } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface EmiNotificationItemProps {
  notification: Notification;
  loan?: Loan;
  onMarkEmiPaid?: (loanId: string, emiAmount: number) => Promise<void>;
  onDismiss: (notificationId: string) => void;
  onMarkAsRead: (notificationId: string) => void;
}

const EmiNotificationItem = ({
  notification,
  loan,
  onMarkEmiPaid,
  onDismiss,
  onMarkAsRead,
}: EmiNotificationItemProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleMarkAsPaid = async () => {
    if (!loan || !onMarkEmiPaid || isProcessing) return;

    try {
      setIsProcessing(true);
      await onMarkEmiPaid(loan.id, loan.emiAmount);
      await onDismiss(notification.id);

      toast({
        title: "EMI Payment Recorded",
        description: `${formatCurrency(loan.emiAmount)} EMI for ${loan.name} has been recorded.`,
      });
    } catch (error) {
      console.error("Error marking EMI as paid:", error);
      toast({
        title: "Error",
        description: "Failed to record EMI payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDismiss = () => {
    onDismiss(notification.id);
  };

  const handleMarkAsRead = () => {
    onMarkAsRead(notification.id);
  };

  return (
    <div className="relative p-3 rounded-lg border-l-4 border-l-blue-500 bg-blue-50 bg-opacity-80">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <CreditCard className="w-4 h-4 text-blue-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-900">
                {notification.title}
              </h4>
              <p className="text-xs mt-1 text-gray-700">
                {notification.message}
              </p>
              {loan && (
                <p className="text-xs text-blue-600 mt-1 font-medium">
                  Amount: {formatCurrency(loan.emiAmount)}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-2">
                {format(
                  new Date(notification.createdAt),
                  "MMM dd, yyyy • h:mm a",
                )}
              </p>
            </div>
          </div>

          {/* Action buttons for EMI notifications */}
          {notification.type === "emi_reminder" && loan && onMarkEmiPaid && (
            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                onClick={handleMarkAsPaid}
                disabled={isProcessing}
                className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 h-7"
              >
                {isProcessing ? (
                  <div className="w-3 h-3 animate-spin border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Mark as Paid
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDismiss}
                className="text-xs px-3 py-1 h-7"
              >
                <X className="w-3 h-3 mr-1" />
                Dismiss
              </Button>
            </div>
          )}

          {/* Regular notification actions */}
          {notification.type !== "emi_reminder" && (
            <div className="flex items-center gap-2 mt-2">
              {!notification.isRead && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleMarkAsRead}
                  className="text-xs px-2 py-1 h-6"
                >
                  Mark as Read
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                className="text-xs px-2 py-1 h-6 hover:bg-red-100 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          )}

          {!notification.isRead && (
            <div className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full"></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmiNotificationItem;
