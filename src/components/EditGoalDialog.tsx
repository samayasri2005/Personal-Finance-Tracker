
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Goal } from "@/types/financial";

interface EditGoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Goal | null;
  onUpdateGoal: (id: string, goalData: Partial<Goal>) => void;
}

const EditGoalDialog = ({ open, onOpenChange, goal, onUpdateGoal }: EditGoalDialogProps) => {
  const [name, setName] = useState(goal?.name || "");
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount.toString() || "");
  const [savedAmount, setSavedAmount] = useState(goal?.savedAmount.toString() || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal && name && targetAmount) {
      onUpdateGoal(goal.id, {
        name,
        targetAmount: parseFloat(targetAmount),
        savedAmount: parseFloat(savedAmount) || 0
      });
      onOpenChange(false);
    }
  };

  const colors = [
    "from-blue-500 to-blue-600",
    "from-green-500 to-green-600", 
    "from-purple-500 to-purple-600",
    "from-red-500 to-red-600",
    "from-yellow-500 to-yellow-600",
    "from-pink-500 to-pink-600"
  ];

  const icons = ["🎯", "🏠", "🚗", "✈️", "💻", "🎓", "💍", "📱"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Goal</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Goal Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Emergency Fund"
              required
            />
          </div>

          <div>
            <Label htmlFor="target">Target Amount (₹)</Label>
            <Input
              id="target"
              type="number"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="50000"
              required
              min="1"
            />
          </div>

          <div>
            <Label htmlFor="saved">Current Saved Amount (₹)</Label>
            <Input
              id="saved"
              type="number"
              value={savedAmount}
              onChange={(e) => setSavedAmount(e.target.value)}
              placeholder="0"
              min="0"
            />
          </div>

          <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Update Goal
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditGoalDialog;
