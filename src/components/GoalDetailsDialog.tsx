
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Goal } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface GoalDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Goal | null;
}

const GoalDetailsDialog = ({ open, onOpenChange, goal }: GoalDetailsDialogProps) => {
  const isMobile = useIsMobile();

  if (!goal) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const progress = (goal.savedAmount / goal.targetAmount) * 100;
  const remaining = goal.targetAmount - goal.savedAmount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isMobile ? 'max-w-sm' : 'max-w-md'}`}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{goal.icon}</span>
            {goal.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{progress.toFixed(1)}%</span>
            </div>
            <Progress value={progress} className="h-3" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600">Saved</p>
              <p className="font-bold text-green-600">{formatCurrency(goal.savedAmount)}</p>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600">Remaining</p>
              <p className="font-bold text-blue-600">{formatCurrency(remaining)}</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-gray-600">Target</p>
              <p className="font-bold text-purple-600">{formatCurrency(goal.targetAmount)}</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Status</p>
              <Badge variant={progress >= 100 ? "default" : "secondary"}>
                {progress >= 100 ? "Completed" : "In Progress"}
              </Badge>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Transaction History</h4>
            {goal.transactions && goal.transactions.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No transactions yet</p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-2">
                {goal.transactions?.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded"
                  >
                    <div>
                      <p className="font-medium">
                        {transaction.type === 'add' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(transaction.date).toLocaleDateString()}
                      </p>
                      {transaction.note && (
                        <p className="text-xs text-gray-600 italic">{transaction.note}</p>
                      )}
                    </div>
                    <Badge variant={transaction.type === 'add' ? 'default' : 'destructive'}>
                      {transaction.type === 'add' ? 'Added' : 'Withdrawn'}
                    </Badge>
                  </div>
                )) || []}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GoalDetailsDialog;
