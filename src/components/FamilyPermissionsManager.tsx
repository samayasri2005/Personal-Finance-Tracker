import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Shield,
  Crown,
  Baby,
  Eye,
  Edit,
  Trash2,
  Plus,
  Settings,
  Users,
  DollarSign,
  Target,
  CreditCard,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { FamilyRole, FamilyPermissions, FamilyMember } from "@/types/family";

interface FamilyPermissionsManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FamilyPermissionsManager: React.FC<FamilyPermissionsManagerProps> = ({
  open,
  onOpenChange,
}) => {
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(
    null,
  );
  const [editingPermissions, setEditingPermissions] =
    useState<FamilyPermissions | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();
  const {
    familyMembers,
    userFamilyRole,
    updateMemberRole,
    updateMemberPermissions,
    canUserPerformAction,
  } = useFamilyContext();

  const getRoleIcon = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "member":
        return <Shield className="w-4 h-4 text-blue-500" />;
      case "child":
        return <Baby className="w-4 h-4 text-purple-500" />;
    }
  };

  const getRoleColor = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "member":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "child":
        return "bg-purple-100 text-purple-800 border-purple-200";
    }
  };

  const getDefaultPermissions = (role: FamilyRole): FamilyPermissions => {
    switch (role) {
      case "admin":
        return {
          can_view_all_expenses: true,
          can_edit_shared_budgets: true,
          can_edit_shared_goals: true,
          can_manage_members: true,
          can_view_financial_reports: true,
          can_manage_categories: true,
          can_export_data: true,
          can_view_member_expenses: true,
          can_delete_expenses: true,
          spending_limit: null,
          requires_approval_over: null,
        };
      case "member":
        return {
          can_view_all_expenses: true,
          can_edit_shared_budgets: false,
          can_edit_shared_goals: true,
          can_manage_members: false,
          can_view_financial_reports: true,
          can_manage_categories: false,
          can_export_data: true,
          can_view_member_expenses: false,
          can_delete_expenses: false,
          spending_limit: 10000,
          requires_approval_over: 5000,
        };
      case "child":
        return {
          can_view_all_expenses: false,
          can_edit_shared_budgets: false,
          can_edit_shared_goals: false,
          can_manage_members: false,
          can_view_financial_reports: false,
          can_manage_categories: false,
          can_export_data: false,
          can_view_member_expenses: false,
          can_delete_expenses: false,
          spending_limit: 1000,
          requires_approval_over: 500,
        };
    }
  };

  const handleRoleChange = async (
    member: FamilyMember,
    newRole: FamilyRole,
  ) => {
    if (!canUserPerformAction("manage_members")) {
      toast({
        title: "Permission Denied",
        description: "You don't have permission to change member roles.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await updateMemberRole?.(member.id, newRole);
      toast({
        title: "Role Updated",
        description: `${member.display_name}'s role has been updated to ${newRole}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update member role.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePermissionChange = (
    permission: keyof FamilyPermissions,
    value: boolean | number,
  ) => {
    if (!editingPermissions) return;

    setEditingPermissions({
      ...editingPermissions,
      [permission]: value,
    });
  };

  const savePermissions = async () => {
    if (!selectedMember || !editingPermissions) return;

    setIsLoading(true);
    try {
      await updateMemberPermissions?.(selectedMember.id, editingPermissions);
      toast({
        title: "Permissions Updated",
        description: `${selectedMember.display_name}'s permissions have been updated.`,
      });
      setSelectedMember(null);
      setEditingPermissions(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update permissions.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openPermissionsEditor = (member: FamilyMember) => {
    setSelectedMember(member);
    setEditingPermissions(
      member.permissions || getDefaultPermissions(member.role),
    );
  };

  const permissionCategories = [
    {
      title: "Viewing Permissions",
      icon: <Eye className="w-4 h-4" />,
      permissions: [
        {
          key: "can_view_all_expenses",
          label: "View all family expenses",
          description: "Can see expenses from all family members",
        },
        {
          key: "can_view_member_expenses",
          label: "View individual member expenses",
          description: "Can see expenses of specific family members",
        },
        {
          key: "can_view_financial_reports",
          label: "View financial reports",
          description: "Access to analytics and financial summaries",
        },
      ],
    },
    {
      title: "Editing Permissions",
      icon: <Edit className="w-4 h-4" />,
      permissions: [
        {
          key: "can_edit_shared_budgets",
          label: "Edit shared budgets",
          description: "Modify family budget allocations and limits",
        },
        {
          key: "can_edit_shared_goals",
          label: "Edit shared goals",
          description: "Modify family savings goals and targets",
        },
        {
          key: "can_manage_categories",
          label: "Manage expense categories",
          description: "Add, edit, or delete expense categories",
        },
        {
          key: "can_delete_expenses",
          label: "Delete expenses",
          description: "Remove expenses from family records",
        },
      ],
    },
    {
      title: "Administrative Permissions",
      icon: <Settings className="w-4 h-4" />,
      permissions: [
        {
          key: "can_manage_members",
          label: "Manage family members",
          description: "Invite, remove, or change member roles",
        },
        {
          key: "can_export_data",
          label: "Export data",
          description: "Download family financial data and reports",
        },
      ],
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Family Permissions Manager
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="members" className="h-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="members">Member Roles</TabsTrigger>
            <TabsTrigger value="permissions">Detailed Permissions</TabsTrigger>
          </TabsList>

          <TabsContent
            value="members"
            className="space-y-4 max-h-[60vh] overflow-y-auto"
          >
            <div className="grid gap-4">
              {familyMembers.map((member) => (
                <Card key={member.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar>
                          <AvatarImage src={member.avatar_url || ""} />
                          <AvatarFallback>
                            {member.display_name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{member.display_name}</p>
                          <p className="text-sm text-gray-600">
                            {member.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          {getRoleIcon(member.role)}
                          <Badge className={getRoleColor(member.role)}>
                            {member.role}
                          </Badge>
                        </div>

                        {canUserPerformAction("manage_members") &&
                          member.role !== "admin" && (
                            <Select
                              value={member.role}
                              onValueChange={(value) =>
                                handleRoleChange(member, value as FamilyRole)
                              }
                              disabled={isLoading}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="member">Member</SelectItem>
                                <SelectItem value="child">Child</SelectItem>
                                {userFamilyRole === "admin" && (
                                  <SelectItem value="admin">Admin</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openPermissionsEditor(member)}
                          disabled={!canUserPerformAction("manage_members")}
                        >
                          <Settings className="w-4 h-4 mr-1" />
                          Configure
                        </Button>
                      </div>
                    </div>

                    {/* Quick Permission Summary */}
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 rounded-full ${member.permissions?.can_view_all_expenses ? "bg-green-500" : "bg-red-500"}`}
                        />
                        <span className="text-xs">View Expenses</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 rounded-full ${member.permissions?.can_edit_shared_budgets ? "bg-green-500" : "bg-red-500"}`}
                        />
                        <span className="text-xs">Edit Budgets</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 rounded-full ${member.permissions?.can_manage_members ? "bg-green-500" : "bg-red-500"}`}
                        />
                        <span className="text-xs">Manage Members</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 rounded-full ${member.permissions?.spending_limit ? "bg-yellow-500" : "bg-green-500"}`}
                        />
                        <span className="text-xs">Spending Limit</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent
            value="permissions"
            className="space-y-4 max-h-[60vh] overflow-y-auto"
          >
            {selectedMember && editingPermissions ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={selectedMember.avatar_url || ""} />
                      <AvatarFallback>
                        {selectedMember.display_name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">
                        {selectedMember.display_name}
                      </h3>
                      <div className="flex items-center gap-2">
                        {getRoleIcon(selectedMember.role)}
                        <Badge className={getRoleColor(selectedMember.role)}>
                          {selectedMember.role}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedMember(null);
                        setEditingPermissions(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={savePermissions} disabled={isLoading}>
                      Save Changes
                    </Button>
                  </div>
                </div>

                {permissionCategories.map((category) => (
                  <Card key={category.title}>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        {category.icon}
                        <span className="ml-2">{category.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {category.permissions.map((permission) => (
                        <div
                          key={permission.key}
                          className="flex items-center justify-between"
                        >
                          <div className="flex-1">
                            <Label
                              htmlFor={permission.key}
                              className="font-medium"
                            >
                              {permission.label}
                            </Label>
                            <p className="text-sm text-gray-600">
                              {permission.description}
                            </p>
                          </div>
                          <Switch
                            id={permission.key}
                            checked={
                              editingPermissions[
                                permission.key as keyof FamilyPermissions
                              ] as boolean
                            }
                            onCheckedChange={(checked) =>
                              handlePermissionChange(
                                permission.key as keyof FamilyPermissions,
                                checked,
                              )
                            }
                          />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}

                {/* Spending Limits */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <DollarSign className="w-4 h-4" />
                      <span className="ml-2">Spending Limits</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="spending_limit">
                        Daily Spending Limit (₹)
                      </Label>
                      <input
                        id="spending_limit"
                        type="number"
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                        value={editingPermissions.spending_limit || ""}
                        onChange={(e) =>
                          handlePermissionChange(
                            "spending_limit",
                            Number(e.target.value) || null,
                          )
                        }
                        placeholder="No limit"
                      />
                    </div>
                    <div>
                      <Label htmlFor="requires_approval_over">
                        Requires Approval Over (₹)
                      </Label>
                      <input
                        id="requires_approval_over"
                        type="number"
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                        value={editingPermissions.requires_approval_over || ""}
                        onChange={(e) =>
                          handlePermissionChange(
                            "requires_approval_over",
                            Number(e.target.value) || null,
                          )
                        }
                        placeholder="No approval required"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8">
                <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                  Select a Member
                </h3>
                <p className="text-gray-500">
                  Choose a family member from the "Member Roles" tab to
                  configure their detailed permissions.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default FamilyPermissionsManager;
