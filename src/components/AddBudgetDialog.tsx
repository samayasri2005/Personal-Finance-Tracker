import { useState } from "react";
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
import { CreateBudgetData } from "@/types/budget";
import { Category } from "@/types/financial";

interface AddBudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateBudget: (budget: CreateBudgetData) => Promise<void>;
  categories: Category[];
}

const AddBudgetDialog = ({
  open,
  onOpenChange,
  onCreateBudget,
  categories,
}: AddBudgetDialogProps) => {
  const [formData, setFormData] = useState<CreateBudgetData>({
    name: "",
    budget_type: "total",
    amount: 0,
    period: "monthly",
    alert_thresholds: {
      80: true,
      90: true,
      100: true,
    },
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || formData.amount <= 0) {
      return;
    }

    if (formData.budget_type === "category" && !formData.category_id) {
      return;
    }

    setLoading(true);
    try {
      await onCreateBudget(formData);
      handleClose();
    } catch (error) {
      console.error("Error creating budget:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      budget_type: "total",
      amount: 0,
      period: "monthly",
      alert_thresholds: {
        80: true,
        90: true,
        100: true,
      },
    });
    onOpenChange(false);
  };

  const generateBudgetName = () => {
    if (formData.budget_type === "total") {
      return `Total ${formData.period === "monthly" ? "Monthly" : "Weekly"} Budget`;
    } else if (formData.category_id) {
      const category = categories.find((c) => c.id === formData.category_id);
      return `${category?.name || "Category"} ${formData.period === "monthly" ? "Monthly" : "Weekly"} Budget`;
    }
    return "";
  };

  const handleAutoName = () => {
    const autoName = generateBudgetName();
    if (autoName) {
      setFormData((prev) => ({ ...prev, name: autoName }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Budget</DialogTitle>
          <DialogDescription>
            Set up a budget to track your spending and get alerts when you're
            approaching your limits.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="budget-type">Budget Type</Label>
            <Select
              value={formData.budget_type}
              onValueChange={(value: "total" | "category") =>
                setFormData((prev) => ({
                  ...prev,
                  budget_type: value,
                  category_id: value === "total" ? undefined : prev.category_id,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select budget type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="total">Total Spending Budget</SelectItem>
                <SelectItem value="category">
                  Category-Specific Budget
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.budget_type === "category" && (
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, category_id: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{category.icon}</span>
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="period">Budget Period</Label>
            <Select
              value={formData.period}
              onValueChange={(value: "weekly" | "monthly") =>
                setFormData((prev) => ({ ...prev, period: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="name">Budget Name</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoName}
              >
                Auto-generate
              </Button>
            </div>
            <Input
              id="name"
              placeholder="Enter budget name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Budget Amount (₹)</Label>
            <Input
              id="amount"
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
                <Label htmlFor="alert-80" className="text-sm font-normal">
                  Alert when 80% of budget is used
                </Label>
                <Switch
                  id="alert-80"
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
                <Label htmlFor="alert-90" className="text-sm font-normal">
                  Alert when 90% of budget is used
                </Label>
                <Switch
                  id="alert-90"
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
                <Label htmlFor="alert-100" className="text-sm font-normal">
                  Alert when budget is exceeded
                </Label>
                <Switch
                  id="alert-100"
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

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Budget"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddBudgetDialog;
