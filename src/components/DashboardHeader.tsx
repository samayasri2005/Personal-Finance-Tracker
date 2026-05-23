import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings, RefreshCw, Activity, Wallet } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface DashboardHeaderProps {
  filteredSourceId: string | null;
  moneySources: any[];
  onRefreshBalance: () => Promise<void>;
  onEditBalance: () => void;
  onExport: () => void;
  onClearFilter: () => void;
  onNavigateToMoneySettings?: () => void;
}

const DashboardHeader = ({
  filteredSourceId,
  moneySources,
  onRefreshBalance,
  onEditBalance,
  onExport,
  onClearFilter,
  onNavigateToMoneySettings,
}: DashboardHeaderProps) => {
  const isMobile = useIsMobile();

  return (
    <div
      className={`flex ${isMobile ? "flex-col gap-4" : "flex-row justify-between items-center"}`}
    >
      <div>
        <h1
          className={`${isMobile ? "text-2xl" : "text-3xl"} font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent`}
        >
          Financial Dashboard
        </h1>
        <p className="text-gray-600 mt-1">Your complete financial overview</p>
        {filteredSourceId && (
          <p className="text-sm text-blue-600 mt-1">
            Filtered by:{" "}
            {moneySources.find((s) => s.id === filteredSourceId)?.name}
            <Button
              variant="link"
              size="sm"
              onClick={onClearFilter}
              className="text-blue-600 h-auto p-0 ml-2"
            >
              Clear filter
            </Button>
          </p>
        )}
      </div>
      <div className={`flex gap-2 ${isMobile ? "w-full flex-wrap" : ""}`}>
        {onNavigateToMoneySettings && (
          <Button
            onClick={onNavigateToMoneySettings}
            variant="default"
            className={`flex items-center gap-2 ${isMobile ? "flex-1 min-w-[140px]" : ""}`}
          >
            <Wallet className="w-4 h-4" />
            {!isMobile ? "Money Settings" : "Settings"}
          </Button>
        )}
        <Button
          onClick={onRefreshBalance}
          variant="outline"
          className={`flex items-center gap-2 ${isMobile ? "flex-1" : ""}`}
        >
          <RefreshCw className="w-4 h-4" />
          {!isMobile && "Refresh"}
        </Button>
        <Button
          onClick={onEditBalance}
          variant="outline"
          className={`flex items-center gap-2 ${isMobile ? "flex-1" : ""}`}
        >
          <Settings className="w-4 h-4" />
          {!isMobile && "Adjust"}
        </Button>
        <Button
          onClick={onExport}
          variant="outline"
          className={`flex items-center gap-2 ${isMobile ? "flex-1" : ""}`}
        >
          <Activity className="w-4 h-4" />
          {!isMobile && "Export"}
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;
