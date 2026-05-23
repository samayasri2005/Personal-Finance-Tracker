import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, DollarSign, Plus } from "lucide-react";
import { Loan, LoanTransaction } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

interface AddLoanTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loan: Loan;
  onAddTransaction: (
    transaction: Omit<LoanTransaction, "id" | "createdAt">,
  ) => Promise<void>;
}

const AddLoanTransactionDialog = ({
  open,
  onOpenChange,
  loan,
  onAddTransaction,
}: AddLoanTransactionDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [transactionType, setTransactionType] = useState<
    "emi" | "prepayment" | "partial_prepayment"
  >("emi");
  const [amount, setAmount] = useState("");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [note, setNote] = useState("");

  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateEmiBreakdown = (
    emiAmount: number,
    remainingPrincipal: number,
    interestRate: number,
  ) => {
    if (interestRate === 0) {
      // No-cost EMI
      return {
        principalPaid: emiAmount,
        interestPaid: 0,
      };
    }

    const monthlyRate = interestRate / (12 * 100);
    const interestPaid = remainingPrincipal * monthlyRate;
    const principalPaid = Math.max(0, emiAmount - interestPaid);

    return {
      principalPaid: Math.round(principalPaid),
      interestPaid: Math.round(interestPaid),
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const amountNum = parseFloat(amount);
      const currentRemaining = loan.remainingPrincipal ?? loan.principalAmount;

      let principalPaid = 0;
      let interestPaid = 0;
      let newRemainingBalance = currentRemaining;
      let recalculatedEmi = undefined;
      let updatedTenure = undefined;

      if (transactionType === "emi") {
        const breakdown = calculateEmiBreakdown(
          amountNum,
          currentRemaining,
          loan.interestRate,
        );
        principalPaid = breakdown.principalPaid;
        interestPaid = breakdown.interestPaid;
        newRemainingBalance = Math.max(0, currentRemaining - principalPaid);
      } else {
        // Prepayment - entire amount goes towards principal
        principalPaid = Math.min(amountNum, currentRemaining);
        interestPaid = 0;
        newRemainingBalance = Math.max(0, currentRemaining - principalPaid);

        // For prepayments, we could recalculate EMI or tenure
        if (transactionType === "prepayment" && newRemainingBalance > 0) {
          // Reduce tenure keeping EMI same
          const monthlyRate = loan.interestRate / (12 * 100);
          if (monthlyRate > 0) {
            const newTenure = Math.ceil(
              Math.log(
                1 + (newRemainingBalance * monthlyRate) / loan.emiAmount,
              ) / Math.log(1 + monthlyRate),
            );
            updatedTenure = Math.max(1, newTenure);
          }
        }
      }

      const transaction: Omit<LoanTransaction, "id" | "createdAt"> = {
        loanId: loan.id,
        amount: amountNum,
        type: transactionType,
        transactionDate,
        principalPaid,
        interestPaid,
        remainingBalance: newRemainingBalance,
        recalculatedEmi,
        updatedTenure,
        note: note.trim() || undefined,
      };

      await onAddTransaction(transaction);

      toast({
        title: "Payment Added",
        description: `${transactionType.toUpperCase()} payment of ${formatCurrency(amountNum)} has been recorded`,
      });

      // Reset form
      setAmount("");
      setNote("");
      setTransactionDate(new Date().toISOString().split("T")[0]);
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error adding loan transaction:", error);
      toast({
        title: "Error",
        description: "Failed to add payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Payment - {loan.name}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current Loan Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Current Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Remaining Balance:</span>
                <span className="font-semibold">
                  {formatCurrency(
                    loan.remainingPrincipal ?? loan.principalAmount,
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Current EMI:</span>
                <span className="font-semibold">
                  {formatCurrency(loan.emiAmount)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Type */}
          <div className="space-y-2">
            <Label htmlFor="transactionType">Payment Type</Label>
            <Select
              value={transactionType}
              onValueChange={(value: any) => setTransactionType(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="emi">Regular EMI Payment</SelectItem>
                <SelectItem value="partial_prepayment">
                  Partial Prepayment
                </SelectItem>
                <SelectItem value="prepayment">Full Prepayment</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">
              Amount{" "}
              {transactionType === "emi" &&
                `(Suggested: ${formatCurrency(loan.emiAmount)})`}
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="amount"
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-10"
                required
              />
            </div>
            {transactionType === "emi" && amount && (
              <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                <div>
                  Principal:{" "}
                  {formatCurrency(
                    calculateEmiBreakdown(
                      parseFloat(amount) || 0,
                      loan.remainingPrincipal ?? loan.principalAmount,
                      loan.interestRate,
                    ).principalPaid,
                  )}
                </div>
                <div>
                  Interest:{" "}
                  {formatCurrency(
                    calculateEmiBreakdown(
                      parseFloat(amount) || 0,
                      loan.remainingPrincipal ?? loan.principalAmount,
                      loan.interestRate,
                    ).interestPaid,
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Transaction Date */}
          <div className="space-y-2">
            <Label htmlFor="transactionDate">Payment Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="transactionDate"
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note">Note (Optional)</Label>
            <Textarea
              id="note"
              placeholder="Add any notes about this payment..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Adding..." : "Add Payment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddLoanTransactionDialog;
