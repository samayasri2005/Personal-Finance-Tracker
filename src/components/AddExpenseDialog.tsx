
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Plus, Minus, X, TrendingUp, TrendingDown } from "lucide-react";
import { format } from "date-fns";
import { Expense, ExpenseCategory, MoneySource } from "@/types/financial";

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
  categories: ExpenseCategory[];
  moneySources: MoneySource[];
}

const AddExpenseDialog = ({ open, onOpenChange, onAddExpense, categories, moneySources }: AddExpenseDialogProps) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSource, setSelectedSource] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [type, setType] = useState<'credit' | 'debit'>('debit');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount && description && selectedCategory) {
      onAddExpense({
        amount: parseFloat(amount),
        description,
        category: selectedCategory,
        sourceId: selectedSource || undefined,
        tags,
        type
      });
      
      // Reset form
      setAmount("");
      setDescription("");
      setSelectedCategory(null);
      setSelectedSource("");
      setTags([]);
      setNewTag("");
      setSelectedDate(new Date());
      setType('debit');
      onOpenChange(false);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-sm border-white/20">
        <DialogHeader>
          <DialogTitle className={`text-2xl font-bold bg-gradient-to-r ${
            type === 'credit' 
              ? 'from-green-600 to-emerald-600' 
              : 'from-red-600 to-pink-600'
          } bg-clip-text text-transparent`}>
            Add New {type === 'credit' ? 'Income' : 'Expense'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Transaction Type */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('credit')}
              className={`p-4 rounded-xl text-center transition-all duration-200 flex items-center justify-center space-x-2 ${
                type === 'credit'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">Income</span>
            </button>
            <button
              type="button"
              onClick={() => setType('debit')}
              className={`p-4 rounded-xl text-center transition-all duration-200 flex items-center justify-center space-x-2 ${
                type === 'debit'
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <TrendingDown className="w-5 h-5" />
              <span className="font-medium">Expense</span>
            </button>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium text-gray-700">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500"
              className={`bg-white/80 border-gray-200 ${
                type === 'credit' 
                  ? 'focus:border-green-500 focus:ring-green-500' 
                  : 'focus:border-red-500 focus:ring-red-500'
              }`}
              required
              min="0"
              step="0.01"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={type === 'credit' ? "Salary, freelance work..." : "Lunch at restaurant..."}
              className={`bg-white/80 border-gray-200 ${
                type === 'credit' 
                  ? 'focus:border-green-500 focus:ring-green-500' 
                  : 'focus:border-red-500 focus:ring-red-500'
              }`}
              required
            />
          </div>

          {/* Source Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Money Source</Label>
            <Select value={selectedSource} onValueChange={setSelectedSource}>
              <SelectTrigger>
                <SelectValue placeholder="Select source (optional)" />
              </SelectTrigger>
              <SelectContent>
                {moneySources.map(source => (
                  <SelectItem key={source.id} value={source.id}>
                    {source.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Category Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Category</Label>
            <div className="grid grid-cols-3 gap-3">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`p-3 rounded-xl text-center transition-all duration-200 ${
                    selectedCategory?.id === category.id
                      ? `bg-gradient-to-r ${
                          type === 'credit' 
                            ? 'from-green-100 to-emerald-100 border-2 border-green-300' 
                            : 'from-red-100 to-pink-100 border-2 border-red-300'
                        } scale-105`
                      : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="text-2xl mb-1">{category.icon}</div>
                  <div className="text-xs text-gray-600 truncate">{category.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Date Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal bg-white/80 border-gray-200"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Tags (Optional)</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag..."
                className={`bg-white/80 border-gray-200 ${
                  type === 'credit' 
                    ? 'focus:border-green-500 focus:ring-green-500' 
                    : 'focus:border-red-500 focus:ring-red-500'
                }`}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" onClick={addTag} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {tags.map(tag => (
                  <div key={tag} className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full text-sm">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="text-gray-500 hover:text-red-500">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          {selectedCategory && (
            <div className={`p-4 rounded-xl border border-gray-200 ${
              type === 'credit' 
                ? 'bg-gradient-to-r from-green-50 to-emerald-50' 
                : 'bg-gradient-to-r from-gray-50 to-gray-100'
            }`}>
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${selectedCategory.color} flex items-center justify-center text-white text-xl`}>
                  {selectedCategory.icon}
                </div>
                <div>
                  <div className="font-semibold text-gray-800">{description || "Transaction Description"}</div>
                  <div className="text-sm text-gray-600">
                    {selectedCategory.name} • {type === 'credit' ? '+' : '-'}₹{amount || '0'} • {format(selectedDate, "MMM dd")}
                  </div>
                </div>
              </div>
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
                type === 'credit'
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                  : 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700'
              }`}
            >
              Add {type === 'credit' ? 'Income' : 'Expense'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddExpenseDialog;
