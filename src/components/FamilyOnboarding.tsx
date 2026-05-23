import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  UserPlus,
  Crown,
  Home,
  ArrowRight,
  CheckCircle,
  Plus,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { useToast } from "@/hooks/use-toast";
import FamilySetupAlert from "./FamilySetupAlert";
import RLSRecursionAlert from "./RLSRecursionAlert";

interface FamilyOnboardingProps {
  onComplete: () => void;
}

const FamilyOnboarding: React.FC<FamilyOnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState<"choice" | "create" | "join">("choice");
  const [familyName, setFamilyName] = useState("");
  const [familyDescription, setFamilyDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSetupAlert, setShowSetupAlert] = useState(false);
  const [showRLSRecursionAlert, setShowRLSRecursionAlert] = useState(false);

  const { createFamily, joinFamily } = useFamilyContext();
  const { toast } = useToast();

  const handleCreateFamily = async () => {
    if (!familyName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a family name.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await createFamily({
        name: familyName,
        description: familyDescription,
        is_active: true,
        settings: {
          default_member_permissions: {
            can_view_shared_budget: true,
            can_edit_shared_budget: false,
            can_view_shared_goals: true,
            can_edit_shared_goals: true,
            can_view_family_expenses: true,
            can_add_family_expenses: true,
            can_view_member_data: false,
            can_manage_members: false,
          },
          default_child_permissions: {
            can_view_shared_budget: false,
            can_edit_shared_budget: false,
            can_view_shared_goals: true,
            can_edit_shared_goals: false,
            can_view_family_expenses: false,
            can_add_family_expenses: false,
            can_view_member_data: false,
            can_manage_members: false,
            spending_limit: 1000,
            restricted_categories: [],
          },
          privacy_mode: "restricted",
          auto_approve_expenses: false,
          expense_approval_limit: 1000,
          child_spending_notifications: true,
          family_goal_visibility: "all",
        },
      });
      onComplete();
    } catch (error: any) {
      console.error("Error creating family:", error);

      // Extract meaningful error message
      let errorMessage = "Failed to create family";
      let errorTitle = "Error Creating Family";

      if (error?.message) {
        errorMessage = error.message;
        // Special handling for RLS recursion error
        if (error.message.includes("RLS_RECURSION_ERROR")) {
          errorTitle = "Database Policy Error - Fix Required";
          errorMessage =
            "RLS recursion detected! You need to run the FIXED migration script (cleanup_and_recreate_family_schema_fixed.sql) to resolve this issue.";
          setShowRLSRecursionAlert(true); // Show the RLS recursion alert
        }
        // Special handling for table not found error
        else if (error.message.includes("Family tables not found")) {
          errorTitle = "Database Setup Required";
          errorMessage =
            "Family Mode tables are not set up yet. Please run the database migration script to enable Family Mode features.";
          setShowSetupAlert(true); // Show the setup alert
        }
      } else if (error?.error?.message) {
        errorMessage = error.error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
        duration: 10000, // Show longer for important setup messages
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinFamily = async () => {
    if (!inviteCode.trim()) {
      toast({
        title: "Error",
        description: "Please enter an invite code.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await joinFamily(inviteCode);
      onComplete();
    } catch (error: any) {
      console.error("Error joining family:", error);

      // Extract meaningful error message
      let errorMessage = "Failed to join family";
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.error?.message) {
        errorMessage = error.error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast({
        title: "Error Joining Family",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Show RLS recursion alert if recursion detected */}
      {showRLSRecursionAlert && <RLSRecursionAlert />}

      {/* Show setup alert if database tables are missing */}
      {showSetupAlert && <FamilySetupAlert />}

      {/* Header */}
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex items-center gap-2 justify-center">
            <Users className="w-6 h-6" />
            Welcome to Family Mode
          </CardTitle>
          <p className="text-gray-600">
            Manage your family's finances together with shared budgets, goals,
            and expense tracking.
          </p>
        </CardHeader>
      </Card>

      {step === "choice" && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Create Family */}
          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setStep("create")}
          >
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="flex items-center gap-2 justify-center">
                <Crown className="w-5 h-5 text-yellow-500" />
                Create New Family
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Start a new family group and become the administrator. You'll be
                able to invite family members and manage settings.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Full administrative control</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Invite up to 5 members</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Manage budgets and goals</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Parental controls for children</span>
                </div>
              </div>
              <Button className="w-full mt-4" onClick={() => setStep("create")}>
                Create Family
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Join Family */}
          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setStep("join")}
          >
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="flex items-center gap-2 justify-center">
                <Home className="w-5 h-5 text-green-500" />
                Join Existing Family
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Join a family group using an invite code. You'll be able to
                participate in shared budgets and goals.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Access shared budgets</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Contribute to family goals</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Track family expenses</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Keep personal data private</span>
                </div>
              </div>
              <Button
                className="w-full mt-4"
                variant="outline"
                onClick={() => setStep("join")}
              >
                Join Family
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {step === "create" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create Your Family Group
            </CardTitle>
            <p className="text-gray-600">
              Set up your family group with a name and description.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="family-name">Family Name *</Label>
              <Input
                id="family-name"
                placeholder="e.g., Smith Family, The Johnsons"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="family-description">Description (Optional)</Label>
              <Textarea
                id="family-description"
                placeholder="Brief description of your family group..."
                value={familyDescription}
                onChange={(e) => setFamilyDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep("choice")}>
                Back
              </Button>
              <Button
                onClick={handleCreateFamily}
                disabled={loading || !familyName.trim()}
                className="flex-1"
              >
                {loading ? "Creating..." : "Create Family Group"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "join" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Join Family Group
            </CardTitle>
            <p className="text-gray-600">
              Enter the invite code you received from a family administrator.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="invite-code">Invite Code *</Label>
              <Input
                id="invite-code"
                placeholder="Enter 8-character invite code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="font-mono tracking-wider"
                maxLength={8}
              />
              <p className="text-xs text-gray-500 mt-1">
                The invite code is case-insensitive and 8 characters long.
              </p>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep("choice")}>
                Back
              </Button>
              <Button
                onClick={handleJoinFamily}
                disabled={loading || !inviteCode.trim()}
                className="flex-1"
              >
                {loading ? "Joining..." : "Join Family Group"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Features Overview */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="text-center">Family Mode Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-medium mb-2">Role-Based Access</h4>
              <p className="text-sm text-gray-600">
                Admins, Members, and Children have different permissions and
                access levels.
              </p>
            </div>
            <div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="font-medium mb-2">Data Separation</h4>
              <p className="text-sm text-gray-600">
                Personal and family data remain separate. Switch between modes
                easily.
              </p>
            </div>
            <div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-medium mb-2">Child Safety</h4>
              <p className="text-sm text-gray-600">
                Child accounts have restricted access and spending limits for
                safety.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FamilyOnboarding;
