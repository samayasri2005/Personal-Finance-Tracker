import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  RefreshCw,
  Activity,
  Wallet,
  Bell,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import ModeToggle from "@/components/UpdatedModeToggle";
import NotificationCenter from "@/components/NotificationCenter";

interface EnhancedDashboardHeaderProps {
  user: any;
  currentMode: string;
  onModeChange: (mode: any) => void;
  filteredSourceId: string | null;
  moneySources: any[];
  loans: any[];
  onRefreshBalance: () => Promise<void>;
  onEditBalance: () => void;
  onExport: () => void;
  onClearFilter: () => void;
  onNavigateToMoneySettings?: () => void;
  onMarkEmiPaid: (loanId: string) => void;
  onShowFamilyOnboarding?: () => void;
  onSignOut: () => void;
}

const EnhancedDashboardHeader = ({
  user,
  currentMode,
  onModeChange,
  filteredSourceId,
  moneySources,
  loans,
  onRefreshBalance,
  onEditBalance,
  onExport,
  onClearFilter,
  onNavigateToMoneySettings,
  onMarkEmiPaid,
  onShowFamilyOnboarding,
  onSignOut,
}: EnhancedDashboardHeaderProps) => {
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Title and filter info */}
          <div className="flex-1">
            <div className="flex flex-col">
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                EasySave Flow
              </h1>
              <div className="flex items-center gap-4 mt-1">
                <p className="text-gray-600 text-sm">
                  {user ? (
                    <>Welcome back, {user.email?.split("@")[0]}</>
                  ) : (
                    <>Welcome back!</>
                  )}
                </p>
                {filteredSourceId && (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Filtered by:{" "}
                      {
                        moneySources.find((s) => s.id === filteredSourceId)
                          ?.name
                      }
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onClearFilter}
                      className="text-blue-600 h-6 px-2 text-xs"
                    >
                      Clear
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right side - Navigation and actions */}
          <div className="flex items-center gap-3">
            {!isMobile ? (
              <>
                {/* Desktop Navigation */}
                <ModeToggle
                  currentMode={currentMode}
                  onModeChange={onModeChange}
                  user={user}
                  onShowFamilyOnboarding={onShowFamilyOnboarding}
                />

                <NotificationCenter
                  user={user}
                  loans={loans}
                  onMarkEmiPaid={onMarkEmiPaid}
                />

                {/* Sign Out Button */}
                <Button
                  onClick={onSignOut}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                {/* Mobile - Compact notifications and menu */}
                <NotificationCenter
                  user={user}
                  loans={loans}
                  onMarkEmiPaid={onMarkEmiPaid}
                />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex items-center gap-2"
                >
                  {mobileMenuOpen ? (
                    <X className="w-4 h-4" />
                  ) : (
                    <Menu className="w-4 h-4" />
                  )}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {isMobile && mobileMenuOpen && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
            <ModeToggle
              currentMode={currentMode}
              onModeChange={onModeChange}
              user={user}
              onShowFamilyOnboarding={onShowFamilyOnboarding}
            />

            <div className="flex justify-center">
              <Button
                onClick={onSignOut}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedDashboardHeader;
