import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Target,
  Plus,
  Calendar,
  Users,
  TrendingUp,
  DollarSign,
  Gift,
  Star,
  CheckCircle,
  Trophy,
  Sparkles,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { useToast } from "@/hooks/use-toast";
import { User } from "@supabase/supabase-js";
import AddSharedGoalDialog from "./AddSharedGoalDialog";
import { format } from "date-fns";
import confetti from "canvas-confetti";

interface FamilyGoalsPageProps {
  user: User;
}

const FamilyGoalsPage: React.FC<FamilyGoalsPageProps> = ({ user }) => {
  const {
    sharedGoals,
    familyMembers,
    canUserPerformAction,
    updateSharedGoal,
    refreshFamilyData,
  } = useFamilyContext();

  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showContributeDialog, setShowContributeDialog] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [contributionAmount, setContributionAmount] = useState("");
  const [contributionNote, setContributionNote] = useState("");
  const [activeTab, setActiveTab] = useState("active");
  const { toast } = useToast();

  // Calculate goal statistics
  const calculateGoalStats = (goal: any) => {
    const percentage =
      goal.target_amount > 0
        ? (goal.saved_amount / goal.target_amount) * 100
        : 0;
    const remaining = Math.max(0, goal.target_amount - goal.saved_amount);
    const isCompleted = goal.saved_amount >= goal.target_amount;

    return {
      percentage,
      remaining,
      isCompleted,
    };
  };

  // Filter goals
  const activeGoals = sharedGoals.filter((goal) => {
    const stats = calculateGoalStats(goal);
    return !stats.isCompleted;
  });

  const completedGoals = sharedGoals.filter((goal) => {
    const stats = calculateGoalStats(goal);
    return stats.isCompleted;
  });

  const handleContribute = async () => {
    if (!selectedGoal || !contributionAmount) return;

    const amount = parseFloat(contributionAmount);
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid contribution amount.",
        variant: "destructive",
      });
      return;
    }

    try {
      const newSavedAmount = selectedGoal.saved_amount + amount;
      const wasCompleted =
        selectedGoal.saved_amount >= selectedGoal.target_amount;
      const nowCompleted = newSavedAmount >= selectedGoal.target_amount;

      // Update contributors array
      const updatedContributors = [...selectedGoal.contributors];
      const existingContributor = updatedContributors.find(
        (c) => c.member_id === user.id,
      );

      if (existingContributor) {
        existingContributor.contributed_amount += amount;
        existingContributor.last_contribution_date = new Date().toISOString();
      } else {
        updatedContributors.push({
          member_id: user.id,
          contributed_amount: amount,
          contribution_percentage: 0, // Will be recalculated
          last_contribution_date: new Date().toISOString(),
        });
      }

      // Recalculate percentages
      updatedContributors.forEach((contributor) => {
        contributor.contribution_percentage =
          newSavedAmount > 0
            ? (contributor.contributed_amount / newSavedAmount) * 100
            : 0;
      });

      await updateSharedGoal(selectedGoal.id, {
        saved_amount: newSavedAmount,
        contributors: updatedContributors,
      });

      // Show confetti if goal is just completed
      if (!wasCompleted && nowCompleted) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });

        toast({
          title: "🎉 Goal Completed!",
          description: `Congratulations! "${selectedGoal.name}" has been achieved!`,
        });
      } else {
        toast({
          title: "Contribution Added",
          description: `₹${amount.toLocaleString()} contributed to "${selectedGoal.name}"`,
        });
      }

      // Reset form
      setContributionAmount("");
      setContributionNote("");
      setShowContributeDialog(false);
      setSelectedGoal(null);

      await refreshFamilyData();
    } catch (error) {
      console.error("Error contributing to goal:", error);
      toast({
        title: "Error",
        description: "Failed to add contribution. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 75) return "bg-blue-500";
    if (percentage >= 50) return "bg-yellow-500";
    return "bg-gray-500";
  };

  const getMotivationalMessage = (percentage: number) => {
    if (percentage >= 100) return "🎉 Goal achieved!";
    if (percentage >= 90) return "🔥 So close!";
    if (percentage >= 75) return "💪 Great progress!";
    if (percentage >= 50) return "📈 Halfway there!";
    if (percentage >= 25) return "🚀 Good start!";
    return "✨ Let's begin!";
  };

  const renderGoalCard = (goal: any) => {
    const stats = calculateGoalStats(goal);
    const currentUserContribution = goal.contributors.find(
      (c: any) => c.member_id === user.id,
    );

    return (
      <Card key={goal.id} className="overflow-hidden relative">
        {stats.isCompleted && (
          <div className="absolute top-2 right-2 z-10">
            <Badge className="bg-green-500 text-white">
              <Trophy className="w-3 h-3 mr-1" />
              Completed
            </Badge>
          </div>
        )}

        <CardHeader>
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl"
              style={{ backgroundColor: goal.color }}
            >
              {goal.icon}
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg">{goal.name}</CardTitle>
              <p className="text-sm text-gray-600">
                ₹{goal.saved_amount.toLocaleString()} of ₹
                {goal.target_amount.toLocaleString()}
              </p>
              {goal.target_date && (
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <Calendar className="w-3 h-3" />
                  Target: {format(new Date(goal.target_date), "MMM dd, yyyy")}
                </p>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">
                {stats.percentage.toFixed(1)}% complete
              </span>
              <span className="text-sm text-gray-600">
                {getMotivationalMessage(stats.percentage)}
              </span>
            </div>
            <div className="relative">
              <Progress
                value={Math.min(stats.percentage, 100)}
                className="h-3"
              />
              <div
                className={`absolute top-0 left-0 h-3 rounded-full transition-all ${getProgressBarColor(stats.percentage)}`}
                style={{ width: `${Math.min(stats.percentage, 100)}%` }}
              />
            </div>
            {!stats.isCompleted && (
              <p className="text-xs text-gray-600">
                ₹{stats.remaining.toLocaleString()} remaining
              </p>
            )}
          </div>

          {/* Contributors */}
          {goal.contributors.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <Users className="w-4 h-4" />
                Contributors ({goal.contributors.length})
              </h4>
              <div className="space-y-1">
                {goal.contributors.slice(0, 3).map((contributor: any) => {
                  const member = familyMembers.find(
                    (m) => m.user_id === contributor.member_id,
                  );
                  if (!member) return null;

                  return (
                    <div
                      key={contributor.member_id}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                          {member.display_name?.[0] ||
                            member.email[0].toUpperCase()}
                        </div>
                        <span>
                          {member.display_name || member.email.split("@")[0]}
                        </span>
                        {contributor.member_id === user.id && (
                          <Badge variant="outline" className="text-xs">
                            You
                          </Badge>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="font-medium">
                          ₹{contributor.contributed_amount.toLocaleString()}
                        </span>
                        <span className="text-gray-500 ml-1">
                          ({contributor.contribution_percentage.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
                {goal.contributors.length > 3 && (
                  <p className="text-xs text-gray-500">
                    +{goal.contributors.length - 3} more contributors
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2 border-t">
            {!stats.isCompleted && (
              <Button
                onClick={() => {
                  setSelectedGoal(goal);
                  setShowContributeDialog(true);
                }}
                className="flex-1"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Contribute
              </Button>
            )}

            {currentUserContribution && (
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <Gift className="w-4 h-4" />
                Your: ₹
                {currentUserContribution.contributed_amount.toLocaleString()}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Family Goals</h2>
          <p className="text-gray-600">
            Achieve financial goals together as a family
          </p>
        </div>
        {canUserPerformAction("edit_shared_goals") && (
          <Button
            onClick={() => setShowAddGoal(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Goal
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sharedGoals.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeGoals.length} active, {completedGoals.length} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Target Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹
              {activeGoals
                .reduce((sum, goal) => sum + goal.target_amount, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Active goals only</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount Saved</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹
              {sharedGoals
                .reduce((sum, goal) => sum + goal.saved_amount, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total contributions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Progress</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeGoals.length > 0
                ? (
                    activeGoals.reduce((sum, goal) => {
                      const stats = calculateGoalStats(goal);
                      return sum + stats.percentage;
                    }, 0) / activeGoals.length
                  ).toFixed(1)
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">Across active goals</p>
          </CardContent>
        </Card>
      </div>

      {/* Goals Lists */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="active">
            Active Goals ({activeGoals.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedGoals.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeGoals.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeGoals.map(renderGoalCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No active goals</p>
                <p className="text-sm text-gray-400 mb-4">
                  Create your first family goal to start saving together
                </p>
                {canUserPerformAction("edit_shared_goals") && (
                  <Button onClick={() => setShowAddGoal(true)}>
                    Create First Goal
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedGoals.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completedGoals.map(renderGoalCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No completed goals yet</p>
                <p className="text-sm text-gray-400">
                  Completed goals will appear here with celebration
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Goal Dialog */}
      {showAddGoal && (
        <AddSharedGoalDialog open={showAddGoal} onOpenChange={setShowAddGoal} />
      )}

      {/* Contribute Dialog */}
      <Dialog
        open={showContributeDialog}
        onOpenChange={setShowContributeDialog}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              Contribute to Goal
            </DialogTitle>
          </DialogHeader>

          {selectedGoal && (
            <div className="space-y-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl mx-auto mb-2"
                  style={{ backgroundColor: selectedGoal.color }}
                >
                  {selectedGoal.icon}
                </div>
                <h3 className="font-medium">{selectedGoal.name}</h3>
                <p className="text-sm text-gray-600">
                  ₹{selectedGoal.saved_amount.toLocaleString()} of ₹
                  {selectedGoal.target_amount.toLocaleString()}
                </p>
              </div>

              <div>
                <Label htmlFor="contribution-amount">Contribution Amount</Label>
                <Input
                  id="contribution-amount"
                  type="number"
                  placeholder="Enter amount"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="contribution-note">Note (Optional)</Label>
                <Textarea
                  id="contribution-note"
                  placeholder="Add a note for this contribution..."
                  value={contributionNote}
                  onChange={(e) => setContributionNote(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowContributeDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleContribute}
                  disabled={!contributionAmount}
                  className="flex-1"
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  Contribute
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FamilyGoalsPage;
