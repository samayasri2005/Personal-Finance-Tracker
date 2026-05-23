
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRightLeft } from "lucide-react";
import { MoneySource } from "@/types/financial";

interface TransferMoneyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moneySources: MoneySource[];
  onTransfer: (fromSourceId: string, toSourceId: string, amount: number, note?: string) => Promise<void>;
}

const TransferMoneyDialog = ({ open, onOpenChange, moneySources, onTransfer }: TransferMoneyDialogProps) => {
  const [fromSourceId, setFromSourceId] = useState("");
  const [toSourceId, setToSourceId] = useState("");
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fromSourceId || !toSourceId || amount <= 0 || fromSourceId === toSourceId) {
      return;
    }

    setIsLoading(true);
    try {
      await onTransfer(fromSourceId, toSourceId, amount, note);
      
      // Reset form
      setFromSourceId("");
      setToSourceId("");
      setAmount(0);
      setNote("");
      onOpenChange(false);
    } catch (error) {
      console.error('Transfer failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fromSource = moneySources.find(s => s.id === fromSourceId);
  const availableToSources = moneySources.filter(s => s.id !== fromSourceId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5" />
            Transfer Money
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fromSource">From Source</Label>
            <Select value={fromSourceId} onValueChange={setFromSourceId}>
              <SelectTrigger>
                <SelectValue placeholder="Select source to transfer from" />
              </SelectTrigger>
              <SelectContent>
                {moneySources.map(source => (
                  <SelectItem key={source.id} value={source.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: source.color }}
                      />
                      {source.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fromSource && (
              <p className="text-sm text-gray-600">
                Available: ₹{fromSource.currentBalance.toLocaleString()}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="toSource">To Source</Label>
            <Select value={toSourceId} onValueChange={setToSourceId}>
              <SelectTrigger>
                <SelectValue placeholder="Select destination source" />
              </SelectTrigger>
              <SelectContent>
                {availableToSources.map(source => (
                  <SelectItem key={source.id} value={source.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: source.color }}
                      />
                      {source.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Enter amount to transfer"
              min="0.01"
              step="0.01"
              max={fromSource?.currentBalance || 0}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note (Optional)</Label>
            <Input
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Transfer reason or note"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={!fromSourceId || !toSourceId || amount <= 0 || fromSourceId === toSourceId || isLoading}
            >
              {isLoading ? "Transferring..." : "Transfer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TransferMoneyDialog;
