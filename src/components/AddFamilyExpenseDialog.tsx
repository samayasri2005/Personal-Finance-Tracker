import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Receipt, Users } from "lucide-react";
import { format } from "date-fns";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { cn } from "@/lib/utils";

interface AddFamilyExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddFamilyExpenseDialog: React.FC<AddFamilyExpenseDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [splitType, setSplitType] = useState<
    "equal" | "percentage" | "fixed" | "paid_by_only"
  >("equal");
  const [expenseDate, setExpenseDate] = useState<Date>(new Date());
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);

  const { addFamilyExpense, familyMembers } = useFamilyContext();

  const handleSubmit = async () => {
    if (!description.trim() || !amount) return;

    setLoading(true);
    try {
      const expenseAmount = parseFloat(amount);
      let splitDetails;

      switch (splitType) {
        case "equal":
          const equalAmount = expenseAmount / familyMembers.length;
          splitDetails = familyMembers.map((member) => ({
            member_id: member.user_id,
            amount: equalAmount,
            percentage: 100 / familyMembers.length,
            is_paid: false,
          }));
          break;
        case "paid_by_only":
          splitDetails = [
            {
              member_id: "current_user", // Will be replaced with actual user ID
              amount: expenseAmount,
              percentage: 100,
              is_paid: true,
            },
          ];
          break;
        default:
          // For now, default to equal split
          splitDetails = familyMembers.map((member) => ({
            member_id: member.user_id,
            amount: expenseAmount / familyMembers.length,
            percentage: 100 / familyMembers.length,
            is_paid: false,
          }));
      }

      await addFamilyExpense({
        amount: expenseAmount,
        description,
        category_id: "default", // Would need category selection
        paid_by: "current_user", // Will be set by context
        split_type: splitType,
        split_details: splitDetails,
        expense_date: expenseDate.toISOString().split("T")[0],
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
        is_approved: false,
        family_group_id: "",
      });

      // Reset form
      setDescription("");
      setAmount("");
      setSplitType("equal");
      setExpenseDate(new Date());
      setTags("");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Add Family Expense
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="expense-description">Description</Label>
            <Input
              id="expense-description"
              placeholder="e.g., Grocery shopping, Dinner out"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="expense-amount">Amount</Label>
            <Input
              id="expense-amount"
              type="number"
              placeholder="1500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div>
            <Label>Split Type</Label>
            <Select
              value={splitType}
              onValueChange={(value: any) => setSplitType(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="equal">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Split Equally
                  </div>
                </SelectItem>
                <SelectItem value="paid_by_only">Paid by me only</SelectItem>
                <SelectItem value="percentage">
                  Split by Percentage (Coming Soon)
                </SelectItem>
                <SelectItem value="fixed">
                  Fixed Amounts (Coming Soon)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Expense Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(expenseDate, "MMM dd, yyyy")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={expenseDate}
                  onSelect={(date) => date && setExpenseDate(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="expense-tags">Tags (Optional)</Label>
            <Input
              id="expense-tags"
              placeholder="food, utilities, entertainment (comma separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {splitType === "equal" && familyMembers.length > 0 && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800 mb-2">
                Split Preview:
              </p>
              <div className="space-y-1">
                {familyMembers.map((member) => (
                  <div key={member.id} className="flex justify-between text-sm">
                    <span>
                      {member.display_name || member.email.split("@")[0]}
                    </span>
                    <span className="font-medium">
                      ₹
                      {amount
                        ? (parseFloat(amount) / familyMembers.length).toFixed(2)
                        : "0.00"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || !description.trim() || !amount}
              className="flex-1"
            >
              {loading ? "Adding..." : "Add Expense"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddFamilyExpenseDialog;
