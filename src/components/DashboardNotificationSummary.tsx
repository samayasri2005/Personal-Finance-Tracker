import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Calendar,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  Clock,
  ChevronRight,
} from "lucide-react";
import { format, isToday, isTomorrow, addDays } from "date-fns";

interface DashboardNotification {
  id: string;
  type:
    | "emi_due"
    | "bill_due"
    | "goal_milestone"
    | "budget_warning"
    | "payment_reminder";
  title: string;
  description: string;
  amount?: number;
  dueDate?: string;
  priority: "high" | "medium" | "low";
  actionLabel?: string;
  onAction?: () => void;
}

interface DashboardNotificationSummaryProps {
  notifications: DashboardNotification[];
  onViewAll: () => void;
  onMarkAllAsRead?: () => void;
}

const DashboardNotificationSummary = ({
  notifications,
  onViewAll,
  onMarkAllAsRead,
}: DashboardNotificationSummaryProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getNotificationIcon = (type: DashboardNotification["type"]) => {
    switch (type) {
      case "emi_due":
      case "bill_due":
      case "payment_reminder":
        return <CreditCard className="w-4 h-4" />;
      case "goal_milestone":
        return <TrendingUp className="w-4 h-4" />;
      case "budget_warning":
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getNotificationColor = (
    type: DashboardNotification["type"],
    priority: DashboardNotification["priority"],
  ) => {
    if (priority === "high") return "text-red-600 bg-red-50 border-red-200";
    if (priority === "medium")
      return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-blue-600 bg-blue-50 border-blue-200";
  };

  const formatDateRelative = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    const daysFromNow = Math.ceil(
      (date.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    if (daysFromNow <= 7) return `In ${daysFromNow} days`;
    return format(date, "MMM dd");
  };

  // Separate high priority and upcoming items
  const highPriorityNotifications = notifications
    .filter((n) => n.priority === "high")
    .slice(0, 3);
  const upcomingNotifications = notifications
    .filter((n) => n.priority !== "high")
    .slice(0, 2);

  if (notifications.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="w-5 h-5 text-green-600" />
            What's Coming Up
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-gray-500">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">All caught up! No upcoming reminders.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="w-5 h-5 text-blue-600" />
            What's Coming Up
          </CardTitle>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {notifications.length}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewAll}
              className="text-xs flex items-center gap-1"
            >
              View all
              <ChevronRight className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* High Priority Items */}
        {highPriorityNotifications.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-800">
                Needs Attention
              </span>
            </div>
            {highPriorityNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-3 rounded-lg border ${getNotificationColor(notification.type, notification.priority)}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">
                        {notification.title}
                      </h4>
                      <p className="text-xs opacity-75 mt-1">
                        {notification.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs">
                        {notification.amount && (
                          <span className="font-medium">
                            {formatCurrency(notification.amount)}
                          </span>
                        )}
                        {notification.dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateRelative(notification.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {notification.onAction && notification.actionLabel && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={notification.onAction}
                      className="text-xs whitespace-nowrap"
                    >
                      {notification.actionLabel}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upcoming Items */}
        {upcomingNotifications.length > 0 && (
          <div className="space-y-2">
            {highPriorityNotifications.length > 0 && (
              <div className="border-t pt-3 mt-3">
                <span className="text-sm font-medium text-gray-600">
                  Upcoming
                </span>
              </div>
            )}
            {upcomingNotifications.map((notification) => (
              <div
                key={notification.id}
                className="p-3 rounded-lg border bg-gray-50 border-gray-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">
                        {notification.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                        {notification.amount && (
                          <span>{formatCurrency(notification.amount)}</span>
                        )}
                        {notification.dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateRelative(notification.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {notifications.length > 5 && (
          <div className="pt-2 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={onViewAll}
              className="w-full text-xs"
            >
              View all {notifications.length} notifications
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardNotificationSummary;
