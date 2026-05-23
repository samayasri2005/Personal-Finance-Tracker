import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, CreditCard, Receipt } from "lucide-react";
import {
  Policy,
  CreatePolicyTransactionInput,
  PolicyTransactionType,
  PaymentStatus,
} from "@/types/policy";

interface PolicyPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddPayment: (payment: CreatePolicyTransactionInput) => Promise<void>;
  policy: Policy;
}

const PolicyPaymentDialog = ({
  open,
  onOpenChange,
  onAddPayment,
  policy,
}: PolicyPaymentDialogProps) => {
  const [formData, setFormData] = useState({
    amount: policy.premium_amount.toString(),
    transaction_date: new Date().toISOString().split("T")[0],
    payment_method: "",
    transaction_type: "premium" as PolicyTransactionType,
    payment_status: "paid" as PaymentStatus,
    due_date: policy.next_due_date,
    is_advance_payment: false,
    receipt_number: "",
    notes: "",
  });

  const [isCustomAmount, setIsCustomAmount] = useState(false);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.amount || !formData.transaction_date) {
      return;
    }

    const paymentData: CreatePolicyTransactionInput = {
      policy_id: policy.id,
      amount: parseFloat(formData.amount),
      transaction_date: formData.transaction_date,
      payment_method: formData.payment_method || undefined,
      transaction_type: formData.transaction_type,
      payment_status: formData.payment_status,
      due_date: formData.due_date || undefined,
      is_advance_payment: formData.is_advance_payment,
      receipt_number: formData.receipt_number || undefined,
      notes: formData.notes || undefined,
    };

    await onAddPayment(paymentData);
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setFormData({
      amount: policy.premium_amount.toString(),
      transaction_date: new Date().toISOString().split("T")[0],
      payment_method: "",
      transaction_type: "premium",
      payment_status: "paid",
      due_date: policy.next_due_date,
      is_advance_payment: false,
      receipt_number: "",
      notes: "",
    });
    setIsCustomAmount(false);
  };

  const transactionTypes = [
    { value: "premium", label: "Premium Payment", icon: "💰" },
    { value: "late_fee", label: "Late Fee", icon: "⚠️" },
    { value: "bonus", label: "Bonus/Credit", icon: "🎁" },
    { value: "maturity_payout", label: "Maturity Payout", icon: "🏆" },
  ];

  const paymentStatuses = [
    { value: "paid", label: "Paid", color: "bg-green-100 text-green-800" },
    {
      value: "pending",
      label: "Pending",
      color: "bg-yellow-100 text-yellow-800",
    },
    { value: "missed", label: "Missed", color: "bg-red-100 text-red-800" },
    {
      value: "partial",
      label: "Partial",
      color: "bg-orange-100 text-orange-800",
    },
  ];

  const paymentMethods = [
    "Bank Transfer",
    "UPI",
    "Credit Card",
    "Debit Card",
    "Net Banking",
    "Cash",
    "Cheque",
    "Auto Debit",
    "Online Payment",
  ];

  const isOverdue = new Date(policy.next_due_date) < new Date();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-white/95 backdrop-blur-sm border-white/20 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Record Payment
          </DialogTitle>
          <div className="text-sm text-gray-600">
            {policy.name} - {policy.company_provider}
          </div>
        </DialogHeader>

        {/* Policy Info Card */}
        <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-600">Regular Premium</p>
              <p className="font-semibold text-blue-600">
                ₹{policy.premium_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Next Due Date</p>
              <div className="flex items-center gap-2">
                <p
                  className={`font-semibold ${isOverdue ? "text-red-600" : "text-green-600"}`}
                >
                  {new Date(policy.next_due_date).toLocaleDateString()}
                </p>
                {isOverdue && (
                  <Badge variant="destructive" className="text-xs">
                    Overdue
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Transaction Type and Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="transaction_type">Transaction Type</Label>
              <Select
                value={formData.transaction_type}
                onValueChange={(value: PolicyTransactionType) =>
                  handleInputChange("transaction_type", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {transactionTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <span>{type.icon}</span>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_status">Payment Status</Label>
              <Select
                value={formData.payment_status}
                onValueChange={(value: PaymentStatus) =>
                  handleInputChange("payment_status", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      <Badge className={status.color}>{status.label}</Badge>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="amount">Amount (₹) *</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  id="custom_amount"
                  checked={isCustomAmount}
                  onCheckedChange={setIsCustomAmount}
                />
                <Label htmlFor="custom_amount" className="text-sm">
                  Custom Amount
                </Label>
              </div>
            </div>
            <Input
              id="amount"
              type="number"
              value={formData.amount}
              onChange={(e) => handleInputChange("amount", e.target.value)}
              placeholder="25000"
              required
              min="0"
              step="0.01"
              disabled={!isCustomAmount}
              className={!isCustomAmount ? "bg-gray-50" : ""}
            />
            {!isCustomAmount && (
              <p className="text-xs text-gray-500">
                Using regular premium amount
              </p>
            )}
          </div>

          {/* Date and Due Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="transaction_date">Payment Date *</Label>
              <Input
                id="transaction_date"
                type="date"
                value={formData.transaction_date}
                onChange={(e) =>
                  handleInputChange("transaction_date", e.target.value)
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date (Optional)</Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => handleInputChange("due_date", e.target.value)}
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label htmlFor="payment_method">Payment Method (Optional)</Label>
            <Select
              value={formData.payment_method}
              onValueChange={(value) =>
                handleInputChange("payment_method", value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                {paymentMethods.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Receipt Number */}
          <div className="space-y-2">
            <Label htmlFor="receipt_number">
              Receipt/Transaction Number (Optional)
            </Label>
            <Input
              id="receipt_number"
              value={formData.receipt_number}
              onChange={(e) =>
                handleInputChange("receipt_number", e.target.value)
              }
              placeholder="e.g., TXN123456789"
            />
          </div>

          {/* Advanced Payment */}
          <div className="flex items-center space-x-2">
            <Switch
              id="is_advance_payment"
              checked={formData.is_advance_payment}
              onCheckedChange={(checked) =>
                handleInputChange("is_advance_payment", checked)
              }
            />
            <Label htmlFor="is_advance_payment" className="text-sm">
              This is an advance payment (paid before due date)
            </Label>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Any additional notes about this payment..."
              rows={2}
            />
          </div>

          {/* Summary */}
          {formData.amount && (
            <div className="p-3 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Receipt className="h-4 w-4 text-green-600" />
                <h4 className="font-semibold text-gray-800">Payment Summary</h4>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-gray-600">Amount</p>
                  <p className="font-semibold text-green-600">
                    ₹{parseFloat(formData.amount || "0").toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Status</p>
                  <Badge
                    className={
                      paymentStatuses.find(
                        (s) => s.value === formData.payment_status,
                      )?.color
                    }
                  >
                    {
                      paymentStatuses.find(
                        (s) => s.value === formData.payment_status,
                      )?.label
                    }
                  </Badge>
                </div>
                <div>
                  <p className="text-gray-600">Date</p>
                  <p className="font-semibold text-blue-600">
                    {new Date(formData.transaction_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Type</p>
                  <p className="font-semibold text-purple-600">
                    {
                      transactionTypes.find(
                        (t) => t.value === formData.transaction_type,
                      )?.label
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
              disabled={!formData.amount || !formData.transaction_date}
            >
              Record Payment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PolicyPaymentDialog;
