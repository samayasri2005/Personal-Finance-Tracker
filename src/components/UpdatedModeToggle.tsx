import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  User,
  BarChart3,
  Target,
  TrendingDown,
  TrendingUp,
  Calculator,
  Settings,
  ChevronDown,
  Shield,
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
import FamilyModeToggle from "./FamilyModeToggle";

type Mode =
  | "overview"
  | "goals"
  | "expenses"
  | "lending"
  | "loans"
  | "policies"
  | "money-settings";

interface ModeToggleProps {
  currentMode: Mode;
  onModeChange: (mode: Mode) => void;
  user?: any; // Add user prop
  onShowFamilyOnboarding?: () => void; // Add callback for family onboarding
}

const ModeToggle: React.FC<ModeToggleProps> = ({
  currentMode,
  onModeChange,
  user,
  onShowFamilyOnboarding,
}) => {
  const { currentMode: familyMode, currentFamily } = useFamilyContext();

  const modes = [
    {
      id: "overview" as Mode,
      label: "Overview",
      icon: <BarChart3 className="w-4 h-4" />,
      description: "Dashboard overview",
    },
    {
      id: "goals" as Mode,
      label: "Goals",
      icon: <Target className="w-4 h-4" />,
      description: "Savings goals",
    },
    {
      id: "expenses" as Mode,
      label: "Expenses",
      icon: <TrendingDown className="w-4 h-4" />,
      description: "Track expenses",
    },
    {
      id: "lending" as Mode,
      label: "Money Circle",
      icon: <Users className="w-4 h-4" />,
      description: "Lending & borrowing",
    },
    {
      id: "loans" as Mode,
      label: "Loans",
      icon: <Calculator className="w-4 h-4" />,
      description: "Loan tracker",
    },
    {
      id: "policies" as Mode,
      label: "Policies",
      icon: <Shield className="w-4 h-4" />,
      description: "Insurance & policy manager",
    },
    {
      id: "money-settings" as Mode,
      label: "Money Settings",
      icon: <Settings className="w-4 h-4" />,
      description: "Income sources, budgets & cards",
    },
  ];

  const currentModeInfo = modes.find((mode) => mode.id === currentMode);

  // If user is in family mode, don't show the page navigation dropdown
  if (familyMode === "family" && currentFamily) {
    return (
      <div className="flex items-center gap-3">
        {/* Family Mode Toggle */}
        <FamilyModeToggle
          user={user}
          onShowFamilyOnboarding={onShowFamilyOnboarding}
        />

        {/* Family mode indicator - no page navigation */}
        <div className="text-sm text-gray-600">Family Dashboard Active</div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Family Mode Toggle */}
      <FamilyModeToggle
        user={user}
        onShowFamilyOnboarding={onShowFamilyOnboarding}
      />

      {/* Page Mode Toggle */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 min-w-[140px]"
          >
            {currentModeInfo?.icon}
            <span className="hidden sm:inline">{currentModeInfo?.label}</span>
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Page Navigation
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          {modes.map((mode) => (
            <DropdownMenuItem
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className="flex items-center gap-3 cursor-pointer"
            >
              {mode.icon}
              <div className="flex-1">
                <div className="font-medium">{mode.label}</div>
                <div className="text-xs text-gray-500">{mode.description}</div>
              </div>
              {currentMode === mode.id && (
                <Badge variant="secondary" className="text-xs">
                  Active
                </Badge>
              )}
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator />

          <DropdownMenuItem disabled className="text-xs text-gray-500">
            {familyMode === "family" && currentFamily
              ? `Family Mode: ${currentFamily.name}`
              : "Personal Mode"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default ModeToggle;
