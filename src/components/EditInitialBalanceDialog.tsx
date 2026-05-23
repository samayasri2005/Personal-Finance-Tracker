
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MoneySource } from "@/types/financial";

interface EditInitialBalanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentBalance: number;
  selectedSourceId?: string;
  moneySources?: MoneySource[];
  onUpdateBalance: (newBalance: number, sourceId?: string) => void;
}

const EditInitialBalanceDialog = ({ 
  open, 
  onOpenChange, 
  currentBalance, 
  selectedSourceId = "",
  moneySources = [],
  onUpdateBalance 
}: EditInitialBalanceDialogProps) => {
  const [balance, setBalance] = useState(currentBalance.toString());
  const [sourceId, setSourceId] = useState(selectedSourceId);

  useEffect(() => {
    if (open) {
      setBalance(currentBalance.toString());
      setSourceId(selectedSourceId);
    }
  }, [open, currentBalance, selectedSourceId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newBalance = parseFloat(balance) || 0;
    onUpdateBalance(newBalance, sourceId === "none" ? undefined : sourceId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Initial Balance</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="balance">Initial Balance (₹)</Label>
            <Input
              id="balance"
              type="number"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              placeholder="Enter your initial balance"
              required
            />
            <p className="text-sm text-gray-600">
              This represents your starting balance before any lending transactions.
            </p>
          </div>

          {moneySources.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="source">Income Source (Optional)</Label>
              <Select value={sourceId} onValueChange={setSourceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select income source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific source</SelectItem>
                  {moneySources.map(source => (
                    <SelectItem key={source.id} value={source.id}>
                      {source.icon} {source.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex space-x-3">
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
              className="flex-1"
            >
              Update Balance
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditInitialBalanceDialog;
