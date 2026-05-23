import {
  Target,
  TrendingDown,
  Users,
  Calculator,
  BarChart3,
  PiggyBank,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";

interface ModeToggleProps {
  currentMode:
    | "overview"
    | "goals"
    | "expenses"
    | "lending"
    | "loans"
    | "budgets"
    | "creditcards"
    | "minimal";
  onModeChange: (
    mode:
      | "overview"
      | "goals"
      | "expenses"
      | "lending"
      | "loans"
      | "budgets"
      | "creditcards"
      | "minimal",
  ) => void;
}

const ModeToggle = ({ currentMode, onModeChange }: ModeToggleProps) => {
  const isMobile = useIsMobile();

  const modes = [
    {
      key: "overview" as const,
      label: "Dashboard",
      icon: BarChart3,
      description: "Financial overview",
    },
    {
      key: "goals" as const,
      label: "Savings",
      icon: Target,
      description: "Savings goals",
    },
    {
      key: "expenses" as const,
      label: "Expenses",
      icon: TrendingDown,
      description: "Track expenses",
    },
    {
      key: "lending" as const,
      label: "Money Circle",
      icon: Users,
      description: "Lending & borrowing",
    },
    {
      key: "loans" as const,
      label: "Loan Tracker",
      icon: Calculator,
      description: "Personal loans & EMI",
    },
    {
      key: "budgets" as const,
      label: "Budgets",
      icon: PiggyBank,
      description: "Budget tracking",
    },
    {
      key: "creditcards" as const,
      label: "Credit Cards",
      icon: CreditCard,
      description: "Credit card management",
    },
  ];

  const getCurrentModeLabel = () => {
    return modes.find((mode) => mode.key === currentMode)?.label || "Dashboard";
  };

  const getCurrentModeIcon = () => {
    const mode = modes.find((mode) => mode.key === currentMode);
    return mode ? mode.icon : BarChart3;
  };

  const CurrentIcon = getCurrentModeIcon();

  if (isMobile) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between bg-white/50 backdrop-blur-sm border-white/20"
          >
            <div className="flex items-center gap-2">
              <CurrentIcon className="w-4 h-4" />
              <span className="text-sm">{getCurrentModeLabel()}</span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-56 bg-white/95 backdrop-blur-sm border-white/20"
          align="center"
        >
          {modes.map((mode) => {
            const Icon = mode.icon;
            return (
              <DropdownMenuItem
                key={mode.key}
                onClick={() => onModeChange(mode.key)}
                className={`flex items-center gap-3 cursor-pointer ${
                  currentMode === mode.key ? "bg-blue-50 text-blue-700" : ""
                }`}
              >
                <Icon className="w-4 h-4" />
                <div>
                  <div className="font-medium">{mode.label}</div>
                  <div className="text-xs text-gray-500">
                    {mode.description}
                  </div>
                </div>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-white/50 backdrop-blur-sm rounded-lg p-1 border border-white/20">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isActive = currentMode === mode.key;

        return (
          <Button
            key={mode.key}
            variant={isActive ? "default" : "ghost"}
            size="sm"
            onClick={() => onModeChange(mode.key)}
            className={`flex items-center gap-2 transition-all duration-200 ${
              isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-blue-600 hover:bg-white/50"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{mode.label}</span>
          </Button>
        );
      })}
    </div>
  );
};

export default ModeToggle;
