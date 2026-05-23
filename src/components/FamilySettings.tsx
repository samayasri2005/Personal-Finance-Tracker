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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Crown,
  Shield,
  Baby,
  Mail,
  Copy,
  Trash2,
  UserPlus,
  Settings,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { useToast } from "@/hooks/use-toast";
import { FamilyRole } from "@/types/family";

interface FamilySettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FamilySettings: React.FC<FamilySettingsProps> = ({
  open,
  onOpenChange,
}) => {
  const {
    currentFamily,
    familyMembers,
    userFamilyRole,
    inviteMember,
    updateMemberRole,
    removeMember,
    leaveFamily,
    updateFamilySettings,
  } = useFamilyContext();

  const [activeTab, setActiveTab] = useState("members");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<FamilyRole>("member");
  const [isInviting, setIsInviting] = useState(false);
  const { toast } = useToast();

  const getRoleIcon = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "member":
        return <Shield className="w-4 h-4 text-blue-500" />;
      case "child":
        return <Baby className="w-4 h-4 text-purple-500" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getRoleBadgeVariant = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return "default";
      case "member":
        return "secondary";
      case "child":
        return "outline";
      default:
        return "secondary";
    }
  };

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) {
      toast({
        title: "Error",
        description: "Please enter an email address.",
        variant: "destructive",
      });
      return;
    }

    setIsInviting(true);
    try {
      await inviteMember(inviteEmail, inviteRole);
      setInviteEmail("");
      setInviteRole("member");
    } finally {
      setIsInviting(false);
    }
  };

  const handleCopyInviteCode = () => {
    if (currentFamily?.invite_code) {
      navigator.clipboard.writeText(currentFamily.invite_code);
      toast({
        title: "Copied",
        description: "Invite code copied to clipboard!",
      });
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: FamilyRole) => {
    await updateMemberRole(memberId, newRole);
  };

  const handleRemoveMember = async (memberId: string, memberEmail: string) => {
    if (
      window.confirm(
        `Are you sure you want to remove ${memberEmail} from the family?`,
      )
    ) {
      await removeMember(memberId);
    }
  };

  const handleLeaveFamily = async () => {
    const confirmMessage =
      userFamilyRole === "admin"
        ? "As an admin, leaving will transfer ownership to another admin. Are you sure you want to leave?"
        : "Are you sure you want to leave this family group?";

    if (window.confirm(confirmMessage)) {
      await leaveFamily();
      onOpenChange(false);
    }
  };

  if (!currentFamily) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Family Settings - {currentFamily.name}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="danger">Danger Zone</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="space-y-6">
            {/* Invite New Member */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Invite New Member
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="invite-email">Email Address</Label>
                    <Input
                      id="invite-email"
                      type="email"
                      placeholder="member@example.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="invite-role">Role</Label>
                    <Select
                      value={inviteRole}
                      onValueChange={(value: FamilyRole) =>
                        setInviteRole(value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">
                          <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-blue-500" />
                            Member
                          </div>
                        </SelectItem>
                        <SelectItem value="child">
                          <div className="flex items-center gap-2">
                            <Baby className="w-4 h-4 text-purple-500" />
                            Child
                          </div>
                        </SelectItem>
                        {userFamilyRole === "admin" && (
                          <SelectItem value="admin">
                            <div className="flex items-center gap-2">
                              <Crown className="w-4 h-4 text-yellow-500" />
                              Admin
                            </div>
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  onClick={handleInviteMember}
                  disabled={isInviting}
                  className="w-full"
                >
                  {isInviting ? "Sending Invitation..." : "Send Invitation"}
                </Button>
              </CardContent>
            </Card>

            {/* Family Invite Code */}
            <Card>
              <CardHeader>
                <CardTitle>Family Invite Code</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Input
                    value={currentFamily.invite_code}
                    readOnly
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    onClick={handleCopyInviteCode}
                    className="flex items-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    Copy
                  </Button>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Share this code with family members to join the group.
                </p>
              </CardContent>
            </Card>

            {/* Current Members */}
            <Card>
              <CardHeader>
                <CardTitle>Family Members ({familyMembers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {familyMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {getRoleIcon(member.role)}
                        <div>
                          <p className="font-medium">
                            {member.display_name || member.email.split("@")[0]}
                          </p>
                          <p className="text-sm text-gray-600">
                            {member.email}
                          </p>
                        </div>
                        <Badge variant={getRoleBadgeVariant(member.role)}>
                          {member.role}
                        </Badge>
                      </div>

                      {userFamilyRole === "admin" &&
                        member.user_id !== currentFamily.created_by && (
                          <div className="flex items-center gap-2">
                            <Select
                              value={member.role}
                              onValueChange={(newRole: FamilyRole) =>
                                handleUpdateRole(member.id, newRole)
                              }
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="member">Member</SelectItem>
                                <SelectItem value="child">Child</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleRemoveMember(member.id, member.email)
                              }
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            {userFamilyRole === "admin" ? (
              <>
                {/* Family Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Family Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="family-name">Family Name</Label>
                      <Input
                        id="family-name"
                        defaultValue={currentFamily.name}
                        placeholder="Enter family name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="family-description">
                        Description (Optional)
                      </Label>
                      <Input
                        id="family-description"
                        defaultValue={currentFamily.description}
                        placeholder="Brief description of your family group"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Privacy & Permissions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Privacy & Permissions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Auto-approve Expenses</Label>
                        <p className="text-sm text-gray-600">
                          Automatically approve expenses below the limit
                        </p>
                      </div>
                      <Switch
                        checked={currentFamily.settings.auto_approve_expenses}
                        onCheckedChange={(checked) =>
                          updateFamilySettings({
                            auto_approve_expenses: checked,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Expense Approval Limit</Label>
                      <Input
                        type="number"
                        defaultValue={
                          currentFamily.settings.expense_approval_limit
                        }
                        placeholder="1000"
                        onChange={(e) =>
                          updateFamilySettings({
                            expense_approval_limit: parseFloat(e.target.value),
                          })
                        }
                      />
                      <p className="text-sm text-gray-600">
                        Expenses above this amount require approval
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Child Spending Notifications</Label>
                        <p className="text-sm text-gray-600">
                          Notify admins when child accounts make purchases
                        </p>
                      </div>
                      <Switch
                        checked={
                          currentFamily.settings.child_spending_notifications
                        }
                        onCheckedChange={(checked) =>
                          updateFamilySettings({
                            child_spending_notifications: checked,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Family Goal Visibility</Label>
                      <Select
                        value={currentFamily.settings.family_goal_visibility}
                        onValueChange={(value) =>
                          updateFamilySettings({
                            family_goal_visibility: value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Members</SelectItem>
                          <SelectItem value="members_only">
                            Members Only (Exclude Children)
                          </SelectItem>
                          <SelectItem value="admins_only">
                            Admins Only
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                  <p className="text-gray-600">
                    Only family administrators can modify settings.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="danger" className="space-y-6">
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Danger Zone
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-red-50 rounded-lg">
                  <h4 className="font-medium text-red-800 mb-2">
                    Leave Family Group
                  </h4>
                  <p className="text-sm text-red-700 mb-4">
                    {userFamilyRole === "admin"
                      ? "As an admin, leaving will affect family management. Consider transferring admin rights first."
                      : "You will lose access to all shared budgets, goals, and family data."}
                  </p>
                  <Button
                    variant="destructive"
                    onClick={handleLeaveFamily}
                    className="w-full"
                  >
                    Leave Family Group
                  </Button>
                </div>

                {userFamilyRole === "admin" && (
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h4 className="font-medium text-red-800 mb-2">
                      Delete Family Group
                    </h4>
                    <p className="text-sm text-red-700 mb-4">
                      Permanently delete this family group and all associated
                      data. This action cannot be undone.
                    </p>
                    <Button variant="destructive" disabled className="w-full">
                      Delete Family Group (Coming Soon)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default FamilySettings;
