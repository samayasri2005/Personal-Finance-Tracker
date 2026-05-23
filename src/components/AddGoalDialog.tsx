
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Goal } from "@/types/financial";

interface AddGoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'userId'>) => void;
}

const goalPresets = [
  { icon: "🏠", name: "Buy a House", color: "from-blue-500 to-blue-600" },
  { icon: "🚗", name: "New Car", color: "from-red-500 to-red-600" },
  { icon: "✈️", name: "Vacation Trip", color: "from-purple-500 to-purple-600" },
  { icon: "📱", name: "New Phone", color: "from-green-500 to-green-600" },
  { icon: "💻", name: "Laptop", color: "from-gray-500 to-gray-600" },
  { icon: "🎓", name: "Education", color: "from-yellow-500 to-yellow-600" },
  { icon: "💍", name: "Wedding", color: "from-pink-500 to-pink-600" },
  { icon: "🏥", name: "Emergency Fund", color: "from-orange-500 to-orange-600" },
];

const AddGoalDialog = ({ open, onOpenChange, onAddGoal }: AddGoalDialogProps) => {
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(goalPresets[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && targetAmount) {
      onAddGoal({
        name,
        targetAmount: parseFloat(targetAmount),
        savedAmount: 0,
        color: selectedPreset.color,
        icon: selectedPreset.icon,
        transactions: []
      });
      
      // Reset form
      setName("");
      setTargetAmount("");
      setSelectedPreset(goalPresets[0]);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-sm border-white/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
            Create New Goal
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Goal Presets */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Choose a goal type</Label>
            <div className="grid grid-cols-4 gap-3">
              {goalPresets.map((preset, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedPreset(preset)}
                  className={`p-3 rounded-xl text-center transition-all duration-200 ${
                    selectedPreset.icon === preset.icon
                      ? 'bg-gradient-to-r from-blue-100 to-emerald-100 border-2 border-blue-300 scale-105'
                      : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="text-2xl mb-1">{preset.icon}</div>
                  <div className="text-xs text-gray-600 truncate">{preset.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Goal Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-gray-700">Goal Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your goal name..."
              className="bg-white/80 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>

          {/* Target Amount */}
          <div className="space-y-2">
            <Label htmlFor="target" className="text-sm font-medium text-gray-700">Target Amount (₹)</Label>
            <Input
              id="target"
              type="number"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="50000"
              className="bg-white/80 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              required
              min="1"
            />
          </div>

          {/* Preview */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${selectedPreset.color} flex items-center justify-center text-white text-xl`}>
                {selectedPreset.icon}
              </div>
              <div>
                <div className="font-semibold text-gray-800">{name || "Goal Name"}</div>
                <div className="text-sm text-gray-600">
                  Target: ₹{targetAmount ? parseInt(targetAmount).toLocaleString('en-IN') : '0'}
                </div>
              </div>
            </div>
          </div>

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
              className="flex-1 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white"
            >
              Create Goal
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddGoalDialog;
