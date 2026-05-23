import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Goal } from "@/types/financial";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface MinimalModeProps {
  goals: Goal[];
}

const MinimalMode = ({ goals }: MinimalModeProps) => {
  const [viewType, setViewType] = useState<'pie' | 'progress'>('progress');
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const pieData = goals.map(goal => {
    const progress = (goal.savedAmount / goal.targetAmount) * 100;
    return {
      name: goal.name,
      value: goal.savedAmount,
      progress: Math.min(progress, 100),
      color: goal.color,
      icon: goal.icon,
      target: goal.targetAmount
    };
  });

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  if (goals.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-32 h-32 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <PieChart className="w-16 h-16 text-purple-600" />
          </div>
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">No Goals Yet</h3>
          <p className="text-gray-600">Create your first savings goal to see visual progress here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* View Toggle */}
      <div className="flex justify-center">
        <ToggleGroup type="single" value={viewType} onValueChange={(value) => value && setViewType(value as 'pie' | 'progress')}>
          <ToggleGroupItem value="progress" className="px-6">
            Progress Bars
          </ToggleGroupItem>
          <ToggleGroupItem value="pie" className="px-6">
            Pie Chart
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {viewType === 'progress' ? (
        /* Progress Bar View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {goals.map((goal, index) => {
            const progress = (goal.savedAmount / goal.targetAmount) * 100;
            const isCompleted = progress >= 100;
            
            return (
              <Card key={goal.id} className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white/90 backdrop-blur-sm border-white/30">
                <CardContent className="p-8 text-center">
                  {/* Goal Icon */}
                  <div className="text-6xl mb-4">{goal.icon}</div>
                  
                  {/* Goal Name */}
                  <h3 className="text-xl font-bold text-gray-800 mb-4">{goal.name}</h3>
                  
                  {/* Circular Progress */}
                  <div className="relative w-32 h-32 mx-auto mb-6">
                    <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                      {/* Background circle */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      {/* Progress circle */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 40}`}
                        strokeDashoffset={`${2 * Math.PI * 40 * (1 - Math.min(progress, 100) / 100)}`}
                        className={`transition-all duration-1000 ${
                          isCompleted ? 'text-green-500' : 'text-blue-500'
                        }`}
                        strokeLinecap="round"
                      />
                    </svg>
                    {/* Percentage in center */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-800">
                        {Math.round(Math.min(progress, 100))}%
                      </span>
                    </div>
                  </div>
                  
                  {/* Amount Info */}
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      {formatCurrency(goal.savedAmount)} of {formatCurrency(goal.targetAmount)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(Math.max(0, goal.targetAmount - goal.savedAmount))} remaining
                    </p>
                  </div>
                  
                  {isCompleted && (
                    <div className="mt-4 text-green-600 font-semibold">
                      🎉 Goal Completed!
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Pie Chart View */
        <div className="max-w-4xl mx-auto">
          <Card className="bg-white/90 backdrop-blur-sm border-white/30">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-center text-gray-800 mb-8">Goals Overview</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pie Chart */}
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, progress }) => `${name} ${Math.round(progress)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Legend */}
                <div className="space-y-4">
                  {pieData.map((entry, index) => {
                    const isCompleted = entry.progress >= 100;
                    return (
                      <div key={entry.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-2xl">{entry.icon}</span>
                          <div>
                            <p className="font-semibold text-gray-800">{entry.name}</p>
                            <p className="text-sm text-gray-600">
                              {Math.round(entry.progress)}% complete
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-800">{formatCurrency(entry.value)}</p>
                          <p className="text-xs text-gray-500">of {formatCurrency(entry.target)}</p>
                          {isCompleted && <span className="text-green-600 text-xs">✓ Complete</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MinimalMode;
