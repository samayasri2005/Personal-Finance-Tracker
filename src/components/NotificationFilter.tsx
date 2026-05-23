import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Filter,
  Calendar,
  CreditCard,
  Info,
  AlertTriangle,
} from "lucide-react";

export type NotificationFilterType = "all" | "reminder" | "info" | "alert";

interface NotificationFilterProps {
  currentFilter: NotificationFilterType;
  onFilterChange: (filter: NotificationFilterType) => void;
  counts: {
    all: number;
    reminder: number;
    info: number;
    alert: number;
  };
}

const NotificationFilter = ({
  currentFilter,
  onFilterChange,
  counts,
}: NotificationFilterProps) => {
  const filterOptions = [
    {
      id: "all" as NotificationFilterType,
      label: "All Notifications",
      icon: <Filter className="w-4 h-4" />,
      count: counts.all,
    },
    {
      id: "reminder" as NotificationFilterType,
      label: "Reminders",
      icon: <Calendar className="w-4 h-4" />,
      count: counts.reminder,
      description: "Due dates, EMIs, payments",
    },
    {
      id: "info" as NotificationFilterType,
      label: "Information",
      icon: <Info className="w-4 h-4" />,
      count: counts.info,
      description: "Updates, achievements, tips",
    },
    {
      id: "alert" as NotificationFilterType,
      label: "Alerts",
      icon: <AlertTriangle className="w-4 h-4" />,
      count: counts.alert,
      description: "Warnings, overdue items",
    },
  ];

  const currentOption = filterOptions.find(
    (option) => option.id === currentFilter,
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          {currentOption?.icon}
          <span className="hidden sm:inline">{currentOption?.label}</span>
          <span className="sm:hidden">Filter</span>
          {counts.all > 0 && (
            <Badge variant="secondary" className="ml-1">
              {currentFilter === "all" ? counts.all : counts[currentFilter]}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Filter Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {filterOptions.map((option) => (
          <DropdownMenuItem
            key={option.id}
            onClick={() => onFilterChange(option.id)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              {option.icon}
              <div>
                <div className="font-medium">{option.label}</div>
                {option.description && (
                  <div className="text-xs text-gray-500">
                    {option.description}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {option.count > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {option.count}
                </Badge>
              )}
              {currentFilter === option.id && (
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              )}
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationFilter;
