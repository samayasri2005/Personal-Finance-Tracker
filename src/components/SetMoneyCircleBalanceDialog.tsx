
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { MoneySource } from "@/types/financial";

interface SetMoneyCircleBalanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moneySources: MoneySource[];
  onSetBalance: (amount: number, sourceId?: string) => void;
  currentBalance: number;
  selectedSourceId: string;
}

const SetMoneyCircleBalanceDialog = ({ 
  open, 
  onOpenChange, 
  moneySources, 
  onSetBalance,
  currentBalance,
  selectedSourceId
}: SetMoneyCircleBalanceDialogProps) => {
  const [amount, setAmount] = useState(currentBalance.toString());
  const [sourceId, setSourceId] = useState(selectedSourceId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) < 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid amount.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Pass undefined if sourceId is "none", otherwise pass the actual sourceId
      const finalSourceId = sourceId === "none" ? undefined : sourceId;
      onSetBalance(parseFloat(amount), finalSourceId);
      onOpenChange(false);
      
      toast({
        title: "Success",
        description: "Money Circle initial balance updated successfully!",
      });
    } catch (error) {
      console.error('Error setting balance:', error);
      toast({
        title: "Error",
        description: "Failed to update balance. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Money Circle Initial Balance</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Initial Balance Amount</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter initial balance"
              min="0"
              step="0.01"
              required
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Label htmlFor="source">Money Source (Optional)</Label>
            <Select value={sourceId} onValueChange={setSourceId}>
              <SelectTrigger>
                <SelectValue placeholder="Select money source (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No specific source</SelectItem>
                {moneySources.map((source) => (
                  <SelectItem key={source.id} value={source.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: source.color }}
                      />
                      {source.name} - ₹{source.currentBalance.toLocaleString()}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? "Saving..." : "Set Balance"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SetMoneyCircleBalanceDialog;
