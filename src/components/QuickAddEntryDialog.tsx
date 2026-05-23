
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Plus, Minus, Target, Users } from "lucide-react";
import { ExpenseCategory, MoneySource, Goal } from "@/types/financial";

interface QuickAddEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entryType: 'expense' | 'credit' | 'loan' | 'savings' | null;
  categories: ExpenseCategory[];
  moneySources: MoneySource[];
  goals: Goal[];
  onAddExpense: (expense: any) => Promise<void>;
  onAddLending: (lending: any) => Promise<void>;
  onAddTransaction: (goalId: string, transaction: any) => Promise<void>;
}

const QuickAddEntryDialog = ({
  open,
  onOpenChange,
  entryType,
  categories,
  moneySources,
  goals,
  onAddExpense,
  onAddLending,
  onAddTransaction
}: QuickAddEntryDialogProps) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [note, setNote] = useState("");
  const [personName, setPersonName] = useState("");
  const [loanType, setLoanType] = useState<'given' | 'received'>('given');
  const [goalId, setGoalId] = useState("");

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setCategoryId("");
    setSourceId("");
    setNote("");
    setPersonName("");
    setLoanType('given');
    setGoalId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) return;

    try {
      if (entryType === 'expense') {
        if (!categoryId || !sourceId) return;
        await onAddExpense({
          amount: parseFloat(amount),
          description: description || 'Expense',
          category: categories.find(c => c.id === categoryId)!,
          type: 'debit',
          sourceId
        });
      } else if (entryType === 'credit') {
        if (!categoryId || !sourceId) return;
        await onAddExpense({
          amount: parseFloat(amount),
          description: description || 'Income',
          category: categories.find(c => c.id === categoryId)!,
          type: 'credit',
          sourceId
        });
      } else if (entryType === 'loan') {
        if (!personName.trim()) return;
        await onAddLending({
          personName: personName.trim(),
          amount: parseFloat(amount),
          type: loanType,
          date: new Date().toISOString(),
          note: note || undefined,
          status: 'pending',
          reminderEnabled: false
        });
      } else if (entryType === 'savings') {
        if (!goalId) return;
        await onAddTransaction(goalId, {
          amount: parseFloat(amount),
          note: note || undefined,
          type: 'add'
        });
      }

      resetForm();
      onOpenChange(false);
    } catch (error) {
      console.error('Error adding entry:', error);
    }
  };

  const getDialogTitle = () => {
    switch (entryType) {
      case 'expense': return 'Add Expense';
      case 'credit': return 'Add Income';
      case 'loan': return 'Add Loan Entry';
      case 'savings': return 'Add to Savings';
      default: return 'Add Entry';
    }
  };

  const getSubmitButtonText = () => {
    switch (entryType) {
      case 'expense': return 'Add Expense';
      case 'credit': return 'Add Income';
      case 'loan': return 'Add Loan';
      case 'savings': return 'Add to Goal';
      default: return 'Add Entry';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {entryType === 'expense' && <Minus className="w-5 h-5 text-red-500" />}
            {entryType === 'credit' && <Plus className="w-5 h-5 text-green-500" />}
            {entryType === 'loan' && <Users className="w-5 h-5 text-orange-500" />}
            {entryType === 'savings' && <Target className="w-5 h-5 text-purple-500" />}
            {getDialogTitle()}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000"
              required
              min="0.01"
              step="0.01"
            />
          </div>

          {/* Description for expenses/credits */}
          {(entryType === 'expense' || entryType === 'credit') && (
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What was this for?"
                required
              />
            </div>
          )}

          {/* Category for expenses/credits */}
          {(entryType === 'expense' || entryType === 'credit') && (
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      <span className="flex items-center gap-2">
                        <span>{category.icon}</span>
                        {category.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Money Source for expenses/credits */}
          {(entryType === 'expense' || entryType === 'credit') && (
            <div className="space-y-2">
              <Label>Money Source</Label>
              <Select value={sourceId} onValueChange={setSourceId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {moneySources.map(source => (
                    <SelectItem key={source.id} value={source.id}>
                      <span className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: source.color }}
                        />
                        {source.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Person name for loans */}
          {entryType === 'loan' && (
            <div className="space-y-2">
              <Label htmlFor="personName">Person Name</Label>
              <Input
                id="personName"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Who did you lend to / borrow from?"
                required
              />
            </div>
          )}

          {/* Loan type */}
          {entryType === 'loan' && (
            <div className="space-y-2">
              <Label>Loan Type</Label>
              <RadioGroup value={loanType} onValueChange={(value: any) => setLoanType(value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="given" id="given" />
                  <Label htmlFor="given">Money Given (I lent)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="received" id="received" />
                  <Label htmlFor="received">Money Received (I borrowed)</Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Goal selection for savings */}
          {entryType === 'savings' && (
            <div className="space-y-2">
              <Label>Savings Goal</Label>
              <Select value={goalId} onValueChange={setGoalId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select goal" />
                </SelectTrigger>
                <SelectContent>
                  {goals.map(goal => (
                    <SelectItem key={goal.id} value={goal.id}>
                      <span className="flex items-center gap-2">
                        <span>{goal.icon}</span>
                        {goal.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add any additional notes..."
              rows={2}
            />
          </div>

          {/* Actions */}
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
              {getSubmitButtonText()}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default QuickAddEntryDialog;
