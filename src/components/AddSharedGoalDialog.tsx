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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Target } from "lucide-react";
import { format } from "date-fns";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { cn } from "@/lib/utils";

interface AddSharedGoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddSharedGoalDialog: React.FC<AddSharedGoalDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState<Date>();
  const [icon, setIcon] = useState("🎯");
  const [color, setColor] = useState("#3B82F6");
  const [loading, setLoading] = useState(false);

  const { addSharedGoal, familyMembers } = useFamilyContext();

  const goalIcons = [
    "🎯",
    "🏠",
    "✈️",
    "🚗",
    "💍",
    "🎓",
    "🏖️",
    "💰",
    "🎁",
    "⚽",
  ];
  const goalColors = [
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#8B5CF6",
    "#06B6D4",
    "#84CC16",
    "#F97316",
    "#EC4899",
    "#6366F1",
  ];

  const handleSubmit = async () => {
    if (!name.trim() || !targetAmount) return;

    setLoading(true);
    try {
      await addSharedGoal({
        name,
        target_amount: parseFloat(targetAmount),
        saved_amount: 0,
        target_date: targetDate?.toISOString(),
        icon,
        color,
        contributors: familyMembers.map((member) => ({
          member_id: member.id,
          contributed_amount: 0,
          contribution_percentage: 100 / familyMembers.length,
        })),
        is_active: true,
        family_group_id: "",
        created_by: "",
      });

      // Reset form
      setName("");
      setTargetAmount("");
      setTargetDate(undefined);
      setIcon("🎯");
      setColor("#3B82F6");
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
            <Target className="w-5 h-5" />
            Add Family Goal
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="goal-name">Goal Name</Label>
            <Input
              id="goal-name"
              placeholder="e.g., Family Vacation, Emergency Fund"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="target-amount">Target Amount</Label>
            <Input
              id="target-amount"
              type="number"
              placeholder="50000"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
            />
          </div>

          <div>
            <Label>Target Date (Optional)</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !targetDate && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {targetDate
                    ? format(targetDate, "MMM dd, yyyy")
                    : "Pick target date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={targetDate}
                  onSelect={setTargetDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label>Goal Icon</Label>
            <div className="grid grid-cols-5 gap-2 mt-2">
              {goalIcons.map((goalIcon) => (
                <Button
                  key={goalIcon}
                  variant={icon === goalIcon ? "default" : "outline"}
                  className="aspect-square p-0 text-lg"
                  onClick={() => setIcon(goalIcon)}
                >
                  {goalIcon}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label>Goal Color</Label>
            <div className="grid grid-cols-5 gap-2 mt-2">
              {goalColors.map((goalColor) => (
                <Button
                  key={goalColor}
                  variant="outline"
                  className={cn(
                    "aspect-square p-0 border-2",
                    color === goalColor && "ring-2 ring-offset-2 ring-blue-500",
                  )}
                  style={{ backgroundColor: goalColor }}
                  onClick={() => setColor(goalColor)}
                >
                  {color === goalColor && <span className="text-white">✓</span>}
                </Button>
              ))}
            </div>
          </div>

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
              disabled={loading || !name.trim() || !targetAmount}
              className="flex-1"
            >
              {loading ? "Creating..." : "Create Goal"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddSharedGoalDialog;
