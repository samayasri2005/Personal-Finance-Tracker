
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { UserBalance } from "@/types/financial";

interface EditBalanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  balance: UserBalance | null;
  onUpdateBalance: (amount: number) => Promise<void>;
}

const EditBalanceDialog = ({
  open,
  onOpenChange,
  balance,
  onUpdateBalance
}: EditBalanceDialogProps) => {
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (balance && open) {
      setAmount(balance.currentBalance.toString());
    }
  }, [balance, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(Number(amount))) return;

    await onUpdateBalance(Number(amount));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Balance</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Current Balance (₹)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter new balance"
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!amount || isNaN(Number(amount))}>
              Update Balance
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditBalanceDialog;
