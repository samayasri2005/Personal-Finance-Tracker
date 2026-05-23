
import { useState } from "react";
import { Plus, TrendingUp, Calendar, Edit, Trash2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Goal } from "@/types/financial";

interface GoalCardProps {
  goal: Goal;
  onAddTransaction: () => void;
  onEditGoal: () => void;
  onDeleteGoal: () => void;
}

const GoalCard = ({ goal, onAddTransaction, onEditGoal, onDeleteGoal }: GoalCardProps) => {
  const progress = (goal.savedAmount / goal.targetAmount) * 100;
  const isCompleted = progress >= 100;
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Card className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white/80 backdrop-blur-sm border-white/20 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with gradient */}
        <div 
          className={`h-24 bg-gradient-to-r ${goal.color} relative overflow-hidden`}
        >
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative p-6 flex items-center justify-between text-white">
            <div>
              <div className="text-3xl mb-2">{goal.icon}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="text-sm opacity-90">Progress</div>
                <div className="text-2xl font-bold">{Math.round(progress)}%</div>
              </div>
              
              {/* Actions Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={onEditGoal}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Goal
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={onDeleteGoal}
                    className="text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Goal
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">{goal.name}</h3>
            <div className="flex justify-between text-sm text-gray-600 mb-3">
              <span>Saved: {formatCurrency(goal.savedAmount)}</span>
              <span>Target: {formatCurrency(goal.targetAmount)}</span>
            </div>
            <Progress value={progress} className="h-3 mb-4" />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-xs text-gray-500">Remaining</span>
              </div>
              <div className="font-semibold text-gray-800">
                {formatCurrency(Math.max(0, goal.targetAmount - goal.savedAmount))}
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Calendar className="w-4 h-4 text-blue-600 mr-1" />
                <span className="text-xs text-gray-500">Transactions</span>
              </div>
              <div className="font-semibold text-gray-800">{goal.transactions.length}</div>
            </div>
          </div>

          {/* Action Button */}
          <Button 
            onClick={onAddTransaction}
            className={`w-full transition-all duration-300 ${
              isCompleted 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white'
            }`}
            disabled={isCompleted}
          >
            {isCompleted ? (
              <>🎉 Goal Completed!</>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Add Money
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default GoalCard;
