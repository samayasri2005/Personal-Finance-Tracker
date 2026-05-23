import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Minus } from "lucide-react";
import { Transaction } from "@/types/financial";

interface AddTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
  goalName: string;
  goalId: string;
}

const AddTransactionDialog = ({ open, onOpenChange, onAddTransaction, goalName, goalId }: AddTransactionDialogProps) => {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState<'add' | 'withdraw'>('add');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount) {
      onAddTransaction({
        goalId,
        amount: type === 'add' ? parseFloat(amount) : -parseFloat(amount),
        note: note.trim() || undefined,
        type,
      });
      
      // Reset form
      setAmount("");
      setNote("");
      setType('add');
      onOpenChange(false);
    }
  };

  const quickAmounts = [500, 1000, 2000, 5000, 10000];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-sm border-white/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
            {type === 'add' ? 'Add Money' : 'Withdraw Money'}
          </DialogTitle>
          <p className="text-gray-600">to "{goalName}"</p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Transaction Type */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('add')}
              className={`p-4 rounded-xl text-center transition-all duration-200 flex items-center justify-center space-x-2 ${
                type === 'add'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">Add Money</span>
            </button>
            <button
              type="button"
              onClick={() => setType('withdraw')}
              className={`p-4 rounded-xl text-center transition-all duration-200 flex items-center justify-center space-x-2 ${
                type === 'withdraw'
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Minus className="w-5 h-5" />
              <span className="font-medium">Withdraw</span>
            </button>
          </div>

          {/* Quick Amount Buttons */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Quick amounts</Label>
            <div className="grid grid-cols-3 gap-2">
              {quickAmounts.map((quickAmount) => (
                <button
                  key={quickAmount}
                  type="button"
                  onClick={() => setAmount(quickAmount.toString())}
                  className="p-3 text-center rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                >
                  <div className="text-sm font-medium text-gray-800">₹{quickAmount.toLocaleString('en-IN')}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium text-gray-700">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000"
              className="bg-white/80 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-lg"
              required
              min="1"
            />
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note" className="text-sm font-medium text-gray-700">Note (optional)</Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about this transaction..."
              className="bg-white/80 border-gray-200 focus:border-blue-500 focus:ring-blue-500 resize-none"
              rows={3}
            />
          </div>

          {/* Preview */}
          {amount && (
            <div className={`p-4 rounded-xl border-2 ${
              type === 'add' 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`font-semibold ${type === 'add' ? 'text-green-800' : 'text-red-800'}`}>
                    {type === 'add' ? '+' : '-'}₹{parseFloat(amount).toLocaleString('en-IN')}
                  </div>
                  <div className="text-sm text-gray-600">{goalName}</div>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  type === 'add' ? 'bg-green-500' : 'bg-red-500'
                } text-white`}>
                  {type === 'add' ? <Plus className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                </div>
              </div>
              {note && (
                <div className="mt-2 text-sm text-gray-600 italic">"{note}"</div>
              )}
            </div>
          )}

          {/* Actions */}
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
              className={`flex-1 text-white ${
                type === 'add'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                  : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
              }`}
            >
              {type === 'add' ? 'Add Money' : 'Withdraw Money'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddTransactionDialog;
