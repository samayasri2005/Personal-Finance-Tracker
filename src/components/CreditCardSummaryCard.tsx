import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CreditCard,
  Calendar,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Edit,
  Trash2,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CreditCardSummary } from "@/hooks/useCreditCards";

interface CreditCardSummaryCardProps {
  summary: CreditCardSummary;
  onMakePayment: (cardId: string, amount: number) => Promise<void>;
  onAddTransaction: (cardId: string) => void;
  onEdit: () => void;
  onDelete?: () => void;
}

const CreditCardSummaryCard = ({
  summary,
  onMakePayment,
  onAddTransaction,
  onEdit,
  onDelete,
}: CreditCardSummaryCardProps) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  const { card, currentUtilization, availableCredit, status, daysUntilDue } =
    summary;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: CreditCardSummary["status"]) => {
    switch (status) {
      case "overdue":
        return "border-red-500 bg-red-50";
      case "due_soon":
        return "border-orange-500 bg-orange-50";
      case "warning":
        return "border-yellow-500 bg-yellow-50";
      default:
        return "border-gray-200 bg-white";
    }
  };

  const getStatusBadge = (status: CreditCardSummary["status"]) => {
    switch (status) {
      case "overdue":
        return <Badge variant="destructive">Overdue</Badge>;
      case "due_soon":
        return (
          <Badge variant="default" className="bg-orange-600">
            Due Soon
          </Badge>
        );
      case "warning":
        return (
          <Badge variant="secondary" className="bg-yellow-600 text-white">
            High Usage
          </Badge>
        );
      default:
        return <Badge variant="secondary">Good</Badge>;
    }
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return "bg-red-500";
    if (utilization >= 70) return "bg-orange-500";
    if (utilization >= 50) return "bg-yellow-500";
    return "bg-green-500";
  };

  const handleMakePayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (amount > 0) {
      await onMakePayment(card.id, amount);
      setPaymentAmount("");
      setShowPaymentDialog(false);
    }
  };

  return (
    <Card
      className={cn(
        "hover:shadow-md transition-shadow",
        getStatusColor(status),
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg">{card.name}</CardTitle>
              <p className="text-sm text-gray-600">
                ••••{card.name.slice(-4)} • {card.interest_rate}% APR
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {getStatusBadge(status)}
            <div className="flex gap-1 ml-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                className="h-8 w-8 p-0"
              >
                <Edit className="w-4 h-4" />
              </Button>
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDelete}
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Balance Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Current Balance</p>
            <p className="text-xl font-bold text-red-600">
              {formatCurrency(card.current_balance)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Available Credit</p>
            <p className="text-xl font-bold text-green-600">
              {formatCurrency(availableCredit)}
            </p>
          </div>
        </div>

        {/* Credit Utilization */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Credit Utilization</span>
            <span className="text-sm font-bold">
              {currentUtilization.toFixed(1)}%
            </span>
          </div>
          <Progress
            value={currentUtilization}
            className="h-2"
            style={
              {
                "--progress-background":
                  getUtilizationColor(currentUtilization),
              } as React.CSSProperties
            }
          />
          <p className="text-xs text-gray-600">
            {formatCurrency(card.current_balance)} of{" "}
            {formatCurrency(card.credit_limit)} limit used
          </p>
        </div>

        {/* Payment Due Information */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-600" />
            <div>
              <p className="text-sm font-medium">Next Payment Due</p>
              <p className="text-xs text-gray-600">
                {daysUntilDue === 0
                  ? "Today"
                  : daysUntilDue === 1
                    ? "Tomorrow"
                    : daysUntilDue < 0
                      ? `${Math.abs(daysUntilDue)} days overdue`
                      : `In ${daysUntilDue} days`}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold">
              {formatCurrency(card.minimum_payment)}
            </p>
            <p className="text-xs text-gray-600">Minimum due</p>
          </div>
        </div>

        {/* Payment Information */}
        {card.last_payment_date && (
          <div className="text-xs text-gray-600 p-2 bg-blue-50 rounded">
            Last payment: {formatCurrency(card.last_payment_amount || 0)} on{" "}
            {new Date(card.last_payment_date).toLocaleDateString()}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {!showPaymentDialog ? (
            <>
              <Button
                onClick={() => setShowPaymentDialog(true)}
                className="flex-1 gap-2"
                variant={
                  status === "due_soon" || status === "overdue"
                    ? "default"
                    : "outline"
                }
              >
                <DollarSign className="w-4 h-4" />
                Make Payment
              </Button>
              <Button
                onClick={() => onAddTransaction(card.id)}
                variant="outline"
                className="flex-1 gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Purchase
              </Button>
            </>
          ) : (
            <div className="w-full space-y-2">
              <div className="flex gap-2">
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Payment amount"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
                <Button onClick={handleMakePayment} size="sm">
                  Pay
                </Button>
                <Button
                  onClick={() => setShowPaymentDialog(false)}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
              <div className="flex gap-1">
                <Button
                  onClick={() =>
                    setPaymentAmount(card.minimum_payment.toString())
                  }
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  Min ({formatCurrency(card.minimum_payment)})
                </Button>
                <Button
                  onClick={() =>
                    setPaymentAmount(card.current_balance.toString())
                  }
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  Full ({formatCurrency(card.current_balance)})
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CreditCardSummaryCard;
