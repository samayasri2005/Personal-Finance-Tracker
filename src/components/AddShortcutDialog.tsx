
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ExpenseShortcut, ExpenseCategory } from "@/types/financial";
import { Trash2 } from "lucide-react";

interface AddShortcutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddShortcut: (shortcut: Omit<ExpenseShortcut, 'id' | 'createdAt'>) => void;
  onDeleteShortcut?: () => void;
  categories: ExpenseCategory[];
  editingShortcut?: ExpenseShortcut | null;
}

const commonIcons = [
  "☕", "🍔", "🚌", "⛽", "🛒", "🍕", "🚕", "💊", "📱", "🎬",
  "🏪", "🍜", "🚇", "🏥", "📚", "🎮", "👕", "💇", "🧽", "🎵"
];

const AddShortcutDialog = ({
  open,
  onOpenChange,
  onAddShortcut,
  onDeleteShortcut,
  categories,
  editingShortcut
}: AddShortcutDialogProps) => {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("☕");

  useEffect(() => {
    if (editingShortcut) {
      setName(editingShortcut.name);
      setAmount(editingShortcut.amount.toString());
      setSelectedCategoryId(editingShortcut.category.id);
      setSelectedIcon(editingShortcut.icon);
    } else {
      setName("");
      setAmount("");
      setSelectedCategoryId("");
      setSelectedIcon("☕");
    }
  }, [editingShortcut, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !amount || !selectedCategoryId) return;

    const selectedCategory = categories.find(cat => cat.id === selectedCategoryId);
    if (!selectedCategory) return;

    const shortcutData = {
      name: name.trim(),
      amount: parseFloat(amount),
      category: selectedCategory,
      icon: selectedIcon,
      position: editingShortcut?.position ?? 0,
      type: 'debit' as 'credit' | 'debit'
    };

    onAddShortcut(shortcutData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingShortcut ? "Edit Shortcut" : "Add New Shortcut"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Coffee, Bus Fare"
              required
            />
          </div>

          <div>
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="25.00"
              required
            />
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.filter(category => category.id && category.id.trim() !== '').map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <span>{category.icon}</span>
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Icon</Label>
            <div className="grid grid-cols-10 gap-2 mt-2">
              {commonIcons.map((icon) => (
                <Button
                  key={icon}
                  type="button"
                  variant={selectedIcon === icon ? "default" : "outline"}
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => setSelectedIcon(icon)}
                >
                  {icon}
                </Button>
              ))}
            </div>
          </div>

          <DialogFooter className="flex justify-between">
            <div>
              {editingShortcut && onDeleteShortcut && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={onDeleteShortcut}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim() || !amount || !selectedCategoryId}>
                {editingShortcut ? "Update" : "Add"} Shortcut
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddShortcutDialog;
