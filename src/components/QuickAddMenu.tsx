
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus, TrendingDown, Users, Target, Calculator } from "lucide-react";

interface QuickAddMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectEntryType: (type: 'expense' | 'income' | 'goal' | 'lending' | 'loan') => void;
}

const QuickAddMenu = ({ open, onOpenChange, onSelectEntryType }: QuickAddMenuProps) => {
  const handleSelect = (type: 'expense' | 'income' | 'goal' | 'lending' | 'loan') => {
    onSelectEntryType(type);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Quick Add</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4 py-4">
          <Button
            variant="outline"
            className="h-20 flex flex-col gap-2"
            onClick={() => handleSelect('expense')}
          >
            <TrendingDown className="w-6 h-6 text-red-600" />
            <span>Expense</span>
          </Button>
          
          <Button
            variant="outline"
            className="h-20 flex flex-col gap-2"
            onClick={() => handleSelect('income')}
          >
            <Plus className="w-6 h-6 text-green-600" />
            <span>Income</span>
          </Button>
          
          <Button
            variant="outline"
            className="h-20 flex flex-col gap-2"
            onClick={() => handleSelect('goal')}
          >
            <Target className="w-6 h-6 text-blue-600" />
            <span>Goal</span>
          </Button>
          
          <Button
            variant="outline"
            className="h-20 flex flex-col gap-2"
            onClick={() => handleSelect('lending')}
          >
            <Users className="w-6 h-6 text-purple-600" />
            <span>Lending</span>
          </Button>
          
          <Button
            variant="outline"
            className="h-20 flex flex-col gap-2 col-span-2"
            onClick={() => handleSelect('loan')}
          >
            <Calculator className="w-6 h-6 text-orange-600" />
            <span>Personal Loan</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickAddMenu;
