
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { MoneySource } from "@/types/financial";

interface EditMoneySourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source: MoneySource | null;
  onUpdateSource: (id: string, source: Partial<MoneySource>) => void;
}

const EditMoneySourceDialog = ({ open, onOpenChange, source, onUpdateSource }: EditMoneySourceDialogProps) => {
  const [name, setName] = useState("");
  const [type, setType] = useState<'bank_account' | 'credit_card' | 'digital_wallet' | 'cash' | 'investment'>('cash');
  const [currentBalance, setCurrentBalance] = useState(0);
  const [includeInTotal, setIncludeInTotal] = useState(true);
  const [color, setColor] = useState("#3b82f6");

  useEffect(() => {
    if (source) {
      setName(source.name);
      setType(source.type);
      setCurrentBalance(source.currentBalance);
      setIncludeInTotal(source.includeInTotal);
      setColor(source.color);
    }
  }, [source]);

  const typeOptions = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'bank_account', label: 'Bank Account', icon: '🏦' },
    { value: 'digital_wallet', label: 'Digital Wallet', icon: '📱' },
    { value: 'credit_card', label: 'Credit Card', icon: '💳' },
    { value: 'investment', label: 'Investment', icon: '💼' }
  ];

  const colorOptions = [
    "#3b82f6", "#ef4444", "#10b981", "#f59e0b", 
    "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !source) return;

    onUpdateSource(source.id, {
      name: name.trim(),
      type,
      currentBalance,
      includeInTotal,
      color
    });

    onOpenChange(false);
  };

  if (!source) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Money Source</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Source Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Main Bank Account, Cash Wallet"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Source Type</Label>
            <Select value={type} onValueChange={(value: any) => setType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.filter(option => option.value && option.value.trim() !== '').map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className="flex items-center gap-2">
                      <span>{option.icon}</span>
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="balance">Initial Balance</Label>
            <Input
              id="balance"
              type="number"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(Number(e.target.value))}
              placeholder="0"
              step="0.01"
            />
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {colorOptions.map(colorOption => (
                <button
                  key={colorOption}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 ${
                    color === colorOption ? 'border-gray-800' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: colorOption }}
                  onClick={() => setColor(colorOption)}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="include">Include in total balance</Label>
            <Switch
              id="include"
              checked={includeInTotal}
              onCheckedChange={setIncludeInTotal}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Update Source
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditMoneySourceDialog;
