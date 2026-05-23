import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  User,
  Crown,
  Shield,
  Baby,
  Settings,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { FamilyMode, FamilyRole } from "@/types/family";

interface FamilyModeToggleProps {
  className?: string;
  user?: any; // Add user prop
  onShowFamilyOnboarding?: () => void; // Add callback for family onboarding
}

const FamilyModeToggle: React.FC<FamilyModeToggleProps> = ({
  className = "",
  user,
  onShowFamilyOnboarding,
}) => {
  const {
    currentMode,
    setCurrentMode,
    currentFamily,
    userFamilyRole,
    familyMembers,
    error: familyError,
  } = useFamilyContext();

  // Don't show family toggle if there are database errors (tables not set up)
  if (familyError && familyError.includes("relation")) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
          disabled
        >
          <User className="w-4 h-4" />
          Personal Mode
        </Button>
      </div>
    );
  }

  const getRoleIcon = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return <Crown className="w-3 h-3" />;
      case "member":
        return <Shield className="w-3 h-3" />;
      case "child":
        return <Baby className="w-3 h-3" />;
      default:
        return <User className="w-3 h-3" />;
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

  const handleModeChange = (mode: FamilyMode) => {
    // Validate user permissions before allowing mode change
    if (mode === "family" && currentFamily) {
      // Check if user has proper membership status
      const userMembership = familyMembers.find(
        (member) => member.user_id === user?.id,
      );
      if (!userMembership || !userMembership.is_active) {
        console.warn("User is not an active member of the family");
        return;
      }

      // Additional role-based validation could be added here
      if (
        userMembership.role === "child" &&
        !canUserAccessFamilyMode(userMembership)
      ) {
        console.warn("User role does not have access to family mode");
        return;
      }
    }

    setCurrentMode(mode);
  };

  // Helper function to check if user can access family mode based on role
  const canUserAccessFamilyMode = (membership: any) => {
    if (!membership) return false;

    // Admins and members can always access family mode
    if (membership.role === "admin" || membership.role === "member") {
      return true;
    }

    // Children can access if they have the proper permissions
    if (membership.role === "child") {
      return (
        membership.permissions?.can_view_family_expenses ||
        membership.permissions?.can_view_shared_goals
      );
    }

    return false;
  };

  // If user is not part of a family, show personal mode with option to create/join family
  if (!currentFamily) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              Personal Mode
              <ChevronDown className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Mode Selection
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuItem disabled className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <div className="flex-1">
                <div className="font-medium">Personal Mode</div>
                <div className="text-xs text-gray-500">Currently Active</div>
              </div>
              <Badge variant="secondary" className="text-xs">
                Active
              </Badge>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={onShowFamilyOnboarding}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <div className="flex-1">
                <div className="font-medium">Join Family Mode</div>
                <div className="text-xs text-gray-500">
                  Create or join a family
                </div>
              </div>
              <ArrowRight className="w-4 h-4" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={currentMode === "family" ? "default" : "outline"}
            size="sm"
            className="flex items-center gap-2"
          >
            {currentMode === "family" ? (
              <>
                <Users className="w-4 h-4" />
                Family Mode
              </>
            ) : (
              <>
                <User className="w-4 h-4" />
                Personal Mode
              </>
            )}
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Mode Selection
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => handleModeChange("personal")}
            className="flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            <div className="flex-1">
              <div className="font-medium">Personal Mode</div>
              <div className="text-xs text-gray-500">
                Your individual finances
              </div>
            </div>
            {currentMode === "personal" && (
              <Badge variant="secondary" className="text-xs">
                Active
              </Badge>
            )}
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => handleModeChange("family")}
            className="flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            <div className="flex-1">
              <div className="font-medium">Family Mode</div>
              <div className="text-xs text-gray-500">{currentFamily.name}</div>
            </div>
            {currentMode === "family" && (
              <Badge variant="secondary" className="text-xs">
                Active
              </Badge>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel className="text-xs">Your Role</DropdownMenuLabel>
          <DropdownMenuItem disabled className="flex items-center gap-2">
            {getRoleIcon(userFamilyRole!)}
            <span className="capitalize">{userFamilyRole}</span>
            <Badge
              variant={getRoleBadgeVariant(userFamilyRole!)}
              className="text-xs"
            >
              {userFamilyRole === "admin" && "Admin"}
              {userFamilyRole === "member" && "Member"}
              {userFamilyRole === "child" && "Child"}
            </Badge>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel className="text-xs">
            Family Members ({familyMembers.length})
          </DropdownMenuLabel>
          {familyMembers.slice(0, 3).map((member) => (
            <DropdownMenuItem
              key={member.id}
              disabled
              className="flex items-center gap-2 text-xs"
            >
              {getRoleIcon(member.role)}
              <span className="flex-1 truncate">
                {member.display_name || member.email.split("@")[0]}
              </span>
              <Badge
                variant={getRoleBadgeVariant(member.role)}
                className="text-xs"
              >
                {member.role}
              </Badge>
            </DropdownMenuItem>
          ))}
          {familyMembers.length > 3 && (
            <DropdownMenuItem disabled className="text-xs text-gray-500">
              +{familyMembers.length - 3} more members
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Mode indicator badge */}
      {currentMode === "family" && (
        <Badge variant="secondary" className="text-xs">
          {currentFamily.name}
        </Badge>
      )}
    </div>
  );
};

export default FamilyModeToggle;
