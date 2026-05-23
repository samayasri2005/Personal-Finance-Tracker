

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, TrendingUp, Eye } from "lucide-react";
import AddGoalDialog from "./AddGoalDialog";
import AddTransactionDialog from "./AddTransactionDialog";
import GoalDetailsDialog from "./GoalDetailsDialog";
import { Goal, Transaction } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface GoalsDashboardProps {
  goals: Goal[];
  onAddGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'userId' | 'transactions'>) => Promise<void>;
  onAddTransaction: (goalId: string, transaction: Omit<Transaction, 'id' | 'date'>) => Promise<void>;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goalId: string) => Promise<void>;
}

const GoalsDashboard = ({ 
  goals, 
  onAddGoal, 
  onAddTransaction, 
  onEditGoal, 
  onDeleteGoal 
}: GoalsDashboardProps) => {
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isTransactionOpen, setIsTransactionOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalTargetAmount = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSavedAmount = goals.reduce((sum, goal) => sum + goal.savedAmount, 0);
  const totalRemainingAmount = totalTargetAmount - totalSavedAmount;

  const filteredGoals = goals.filter(goal => {
    if (filterStatus === 'completed') {
      return goal.savedAmount >= goal.targetAmount;
    } else if (filterStatus === 'active') {
      return goal.savedAmount < goal.targetAmount;
    }
    return true;
  });

  const handleAddTransaction = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsTransactionOpen(true);
  };

  const handleViewDetails = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsDetailsOpen(true);
  };

  const handleTransactionSubmit = async (transaction: Omit<Transaction, 'id' | 'date'>) => {
    if (selectedGoal) {
      await onAddTransaction(selectedGoal.id, transaction);
      setIsTransactionOpen(false);
      setSelectedGoal(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className={`${isMobile ? 'text-2xl' : 'text-3xl'} font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent`}>
          Savings Goals
        </h1>
        <p className="text-gray-600 mt-1">Track your financial targets</p>
      </div>
      
      {/* Full Width Summary Card */}
      <div className="w-full">
        <div className="bg-white rounded-lg p-4 border w-full">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold">Total Remaining Target</h3>
          </div>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(totalRemainingAmount)}
          </p>
          <p className="text-sm text-gray-600">
            {formatCurrency(totalSavedAmount)} of {formatCurrency(totalTargetAmount)} saved
          </p>
        </div>
      </div>

      {/* Filter and Add Button */}
      <div className={`flex ${isMobile ? 'flex-col gap-3' : 'justify-between items-center'}`}>
        <div className="flex gap-2">
          <Button
            variant={filterStatus === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('all')}
          >
            All Goals
          </Button>
          <Button
            variant={filterStatus === 'active' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('active')}
          >
            Active
          </Button>
          <Button
            variant={filterStatus === 'completed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('completed')}
          >
            Completed
          </Button>
        </div>
        
        <Button 
          onClick={() => setIsAddGoalOpen(true)}
          className={`flex items-center gap-2 ${isMobile ? 'w-full justify-center' : ''}`}
        >
          <Plus className="w-4 h-4" />
          Add New Goal
        </Button>
      </div>

      {/* Goals Grid */}
      <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
        {filteredGoals.map((goal) => {
          const progress = (goal.savedAmount / goal.targetAmount) * 100;
          const isCompleted = progress >= 100;
          
          return (
            <Card key={goal.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{goal.icon}</span>
                    <div>
                      <CardTitle className="text-lg">{goal.name}</CardTitle>
                      <Badge variant={isCompleted ? "default" : "secondary"}>
                        {isCompleted ? "Completed" : "In Progress"}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleViewDetails(goal)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{progress.toFixed(1)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Saved</p>
                    <p className="font-bold text-green-600">{formatCurrency(goal.savedAmount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Target</p>
                    <p className="font-bold text-blue-600">{formatCurrency(goal.targetAmount)}</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleAddTransaction(goal)}
                    className="flex-1"
                    disabled={isCompleted}
                  >
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Add Money
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEditGoal(goal)}
                  >
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredGoals.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            {filterStatus === 'all' ? 'No goals yet' : `No ${filterStatus} goals`}
          </h3>
          <p className="text-gray-500 mb-4">
            {filterStatus === 'all' 
              ? 'Start by creating your first savings goal'
              : `No goals match the ${filterStatus} filter`
            }
          </p>
          {filterStatus === 'all' && (
            <Button onClick={() => setIsAddGoalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Goal
            </Button>
          )}
        </div>
      )}

      {/* Dialogs */}
      <AddGoalDialog
        open={isAddGoalOpen}
        onOpenChange={setIsAddGoalOpen}
        onAddGoal={onAddGoal}
      />

      <AddTransactionDialog
        open={isTransactionOpen}
        onOpenChange={setIsTransactionOpen}
        goalId={selectedGoal?.id || ''}
        goalName={selectedGoal?.name || ''}
        onAddTransaction={handleTransactionSubmit}
      />

      <GoalDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        goal={selectedGoal}
      />
    </div>
  );
};

export default GoalsDashboard;

