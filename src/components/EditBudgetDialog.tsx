import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Budget } from "@/types/budget";
import { Category } from "@/types/financial";

interface EditBudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget: Budget | null;
  categories: Category[];
  onUpdateBudget: (budgetId: string, updates: Partial<Budget>) => Promise<void>;
  onDeleteBudget: (budgetId: string) => Promise<void>;
}

const EditBudgetDialog = ({
  open,
  onOpenChange,
  budget,
  categories,
  onUpdateBudget,
  onDeleteBudget,
}: EditBudgetDialogProps) => {
  const [formData, setFormData] = useState({
    name: "",
    amount: 0,
    alert_thresholds: {
      80: true,
      90: true,
      100: true,
    },
  });
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (budget) {
      setFormData({
        name: budget.name,
        amount: budget.amount,
        alert_thresholds: budget.alert_thresholds,
      });
    }
  }, [budget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!budget || !formData.name || formData.amount <= 0) {
      return;
    }

    setLoading(true);
    try {
      await onUpdateBudget(budget.id, {
        name: formData.name,
        amount: formData.amount,
        alert_thresholds: formData.alert_thresholds,
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating budget:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!budget) return;

    setLoading(true);
    try {
      await onDeleteBudget(budget.id);
      setShowDeleteConfirm(false);
      onOpenChange(false);
    } catch (error) {
      console.error("Error deleting budget:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return (
      categories.find((c) => c.id === categoryId)?.name || "Unknown Category"
    );
  };

  if (!budget) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Budget</DialogTitle>
          <DialogDescription>
            Update your budget settings and alert preferences.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Budget Type Display (Read-only) */}
          <div className="space-y-2">
            <Label>Budget Type</Label>
            <div className="p-3 bg-gray-50 rounded-md text-sm">
              <div className="font-medium">
                {budget.budget_type === "total"
                  ? "Total Spending Budget"
                  : "Category-Specific Budget"}
              </div>
              {budget.budget_type === "category" && budget.category_id && (
                <div className="text-gray-600 mt-1">
                  Category: {getCategoryName(budget.category_id)}
                </div>
              )}
              <div className="text-gray-600 mt-1">
                Period: {budget.period === "monthly" ? "Monthly" : "Weekly"}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-name">Budget Name</Label>
            <Input
              id="edit-name"
              placeholder="Enter budget name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-amount">Budget Amount (₹)</Label>
            <Input
              id="edit-amount"
              type="number"
              placeholder="Enter amount"
              value={formData.amount || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  amount: parseFloat(e.target.value) || 0,
                }))
              }
              required
              min="1"
              step="0.01"
            />
          </div>

          <div className="space-y-4">
            <Label>Alert Thresholds</Label>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-alert-80" className="text-sm font-normal">
                  Alert when 80% of budget is used
                </Label>
                <Switch
                  id="edit-alert-80"
                  checked={formData.alert_thresholds[80]}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      alert_thresholds: {
                        ...prev.alert_thresholds,
                        80: checked,
                      },
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-alert-90" className="text-sm font-normal">
                  Alert when 90% of budget is used
                </Label>
                <Switch
                  id="edit-alert-90"
                  checked={formData.alert_thresholds[90]}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      alert_thresholds: {
                        ...prev.alert_thresholds,
                        90: checked,
                      },
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-alert-100" className="text-sm font-normal">
                  Alert when budget is exceeded
                </Label>
                <Switch
                  id="edit-alert-100"
                  checked={formData.alert_thresholds[100]}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      alert_thresholds: {
                        ...prev.alert_thresholds,
                        100: checked,
                      },
                    }))
                  }
                />
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-between">
            <Button
              type="button"
              variant="destructive"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={loading}
            >
              Delete Budget
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update Budget"}
              </Button>
            </div>
          </DialogFooter>
        </form>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Budget</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this budget? This action cannot
                be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default EditBudgetDialog;
