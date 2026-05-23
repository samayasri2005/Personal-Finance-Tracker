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
import { Card } from "@/components/ui/card";
import {
  CreditCard,
  Receipt,
  Plus,
  Calendar,
  DollarSign,
  FileText,
  History,
} from "lucide-react";
import {
  Policy,
  PolicyTransaction,
  CreatePolicyTransactionInput,
  PolicyTransactionType,
  PaymentStatus,
} from "@/types/policy";

interface PolicyTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddTransaction: (
    transaction: CreatePolicyTransactionInput,
  ) => Promise<void>;
  policy: Policy;
  transactions: PolicyTransaction[];
}

const PolicyTransactionDialog = ({
  open,
  onOpenChange,
  onAddTransaction,
  policy,
  transactions,
}: PolicyTransactionDialogProps) => {
  const [showAddForm, setShowAddForm] = useState(false);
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

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.amount || !formData.transaction_date) {
      return;
    }

    const transactionData: CreatePolicyTransactionInput = {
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

    await onAddTransaction(transactionData);

    // Reset form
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
    setShowAddForm(false);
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

  const getStatusBadge = (status: PaymentStatus) => {
    const statusConfig = paymentStatuses.find((s) => s.value === status);
    return <Badge className={statusConfig?.color}>{statusConfig?.label}</Badge>;
  };

  const sortedTransactions = [...transactions].sort(
    (a, b) =>
      new Date(b.transaction_date).getTime() -
      new Date(a.transaction_date).getTime(),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl bg-white/95 backdrop-blur-sm border-white/20 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <History className="h-5 w-5" />
            Transaction History - {policy.name}
          </DialogTitle>
          <div className="text-sm text-gray-600">{policy.company_provider}</div>
        </DialogHeader>

        {/* Policy Summary */}
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Premium Amount</p>
              <p className="font-semibold text-blue-600">
                ₹{policy.premium_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Frequency</p>
              <p className="font-semibold text-purple-600 capitalize">
                {policy.payment_frequency.replace("_", " ")}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Total Paid</p>
              <p className="font-semibold text-green-600">
                ₹{policy.total_premiums_paid.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Next Due</p>
              <p className="font-semibold text-orange-600">
                {new Date(policy.next_due_date).toLocaleDateString()}
              </p>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">
            Transactions ({transactions.length})
          </h3>
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Button>
        </div>

        {/* Add Transaction Form */}
        {showAddForm && (
          <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200">
            <h4 className="text-lg font-semibold mb-4 text-green-800">
              Add New Transaction
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      handleInputChange("amount", e.target.value)
                    }
                    placeholder="25000"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction_date">Transaction Date *</Label>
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="payment_method">Payment Method</Label>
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

                <div className="space-y-2">
                  <Label htmlFor="receipt_number">Receipt Number</Label>
                  <Input
                    id="receipt_number"
                    value={formData.receipt_number}
                    onChange={(e) =>
                      handleInputChange("receipt_number", e.target.value)
                    }
                    placeholder="e.g., TXN123456789"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  placeholder="Any additional notes..."
                  rows={2}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_advance_payment"
                  checked={formData.is_advance_payment}
                  onCheckedChange={(checked) =>
                    handleInputChange("is_advance_payment", checked)
                  }
                />
                <Label htmlFor="is_advance_payment" className="text-sm">
                  This is an advance payment
                </Label>
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700"
                >
                  Add Transaction
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Transactions List */}
        <div className="space-y-3">
          {sortedTransactions.length === 0 ? (
            <Card className="p-8 text-center">
              <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                No transactions found
              </h3>
              <p className="text-gray-600">
                Start by adding your first transaction.
              </p>
            </Card>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {sortedTransactions.map((transaction) => (
                <Card
                  key={transaction.id}
                  className="p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="p-1 bg-blue-100 rounded">
                            {transaction.transaction_type === "premium" && (
                              <CreditCard className="h-4 w-4 text-blue-600" />
                            )}
                            {transaction.transaction_type === "late_fee" && (
                              <FileText className="h-4 w-4 text-red-600" />
                            )}
                            {transaction.transaction_type === "bonus" && (
                              <DollarSign className="h-4 w-4 text-green-600" />
                            )}
                            {transaction.transaction_type ===
                              "maturity_payout" && (
                              <Receipt className="h-4 w-4 text-purple-600" />
                            )}
                          </div>
                          <span className="font-medium capitalize">
                            {transaction.transaction_type.replace("_", " ")}
                          </span>
                        </div>
                        {getStatusBadge(transaction.payment_status)}
                        {transaction.is_advance_payment && (
                          <Badge variant="secondary" className="text-xs">
                            Advance
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Amount</p>
                          <p className="font-semibold">
                            ₹{transaction.amount.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Date</p>
                          <p>
                            {new Date(
                              transaction.transaction_date,
                            ).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Method</p>
                          <p>{transaction.payment_method || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Receipt</p>
                          <p className="font-mono text-xs">
                            {transaction.receipt_number || "N/A"}
                          </p>
                        </div>
                      </div>

                      {transaction.notes && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <p className="text-sm text-gray-600">
                            {transaction.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={() => onOpenChange(false)} variant="outline">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PolicyTransactionDialog;
