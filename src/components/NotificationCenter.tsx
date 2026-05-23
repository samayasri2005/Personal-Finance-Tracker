import { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X,
  Calendar,
  CreditCard,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useNotifications, Notification } from "@/hooks/useNotifications";
import { User } from "@supabase/supabase-js";
import { format } from "date-fns";
import EmiNotificationItem from "./EmiNotificationItem";
import NotificationFilter, {
  NotificationFilterType,
} from "./NotificationFilter";
import { Loan } from "@/types/financial";

interface NotificationCenterProps {
  user: User | null;
  loans?: Loan[];
  onMarkEmiPaid?: (loanId: string, emiAmount: number) => Promise<void>;
}

const NotificationCenter = ({
  user,
  loans = [],
  onMarkEmiPaid,
}: NotificationCenterProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<NotificationFilterType>("all");

  // Add error handling for notifications hook
  let notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification;

  try {
    const notificationHook = useNotifications(user);
    notifications = notificationHook.notifications || [];
    loading = notificationHook.loading;
    unreadCount = notificationHook.unreadCount || 0;
    markAsRead = notificationHook.markAsRead;
    markAllAsRead = notificationHook.markAllAsRead;
    deleteNotification = notificationHook.deleteNotification;
  } catch (error) {
    console.error("Error in useNotifications hook:", error);
    notifications = [];
    loading = false;
    unreadCount = 0;
    markAsRead = async () => {};
    markAllAsRead = async () => {};
    deleteNotification = async () => {};
  }

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "due_date":
        return <Calendar className="w-4 h-4 text-orange-500" />;
      case "emi_reminder":
        return <CreditCard className="w-4 h-4 text-blue-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "due_date":
        return "border-l-orange-500 bg-orange-50";
      case "emi_reminder":
        return "border-l-blue-500 bg-blue-50";
      default:
        return "border-l-gray-500 bg-gray-50";
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    await markAsRead(notificationId);
  };

  const handleDelete = async (notificationId: string) => {
    await deleteNotification(notificationId);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  // Map notification types to filter categories
  const getNotificationFilterType = (
    notification: Notification,
  ): NotificationFilterType => {
    switch (notification.type) {
      case "due_date":
      case "emi_reminder":
        return "reminder";
      case "budget_warning":
      case "credit_limit_warning":
        return "alert";
      default:
        return "info";
    }
  };

  // Filter notifications based on current filter
  const filteredNotifications = notifications.filter((notification) => {
    if (filterType === "all") return true;
    return getNotificationFilterType(notification) === filterType;
  });

  // Calculate filter counts
  const filterCounts = {
    all: notifications.length,
    reminder: notifications.filter(
      (n) => getNotificationFilterType(n) === "reminder",
    ).length,
    info: notifications.filter((n) => getNotificationFilterType(n) === "info")
      .length,
    alert: notifications.filter((n) => getNotificationFilterType(n) === "alert")
      .length,
  };

  console.log("NotificationCenter render:", {
    loading,
    unreadCount,
    notifications: notifications?.length,
    filteredNotifications: filteredNotifications?.length,
    filterType,
    user: !!user,
  });

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative border border-gray-200"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs rounded-full"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
          {/* Add a small indicator to show it's working */}
          <div className="absolute bottom-0 right-0 w-2 h-2 bg-blue-500 rounded-full"></div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Notifications</CardTitle>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleMarkAllAsRead}
                    className="text-xs"
                  >
                    <CheckCheck className="w-3 h-3 mr-1" />
                    Mark all read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-6 w-6"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div>
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-600">
                    {unreadCount} unread notification
                    {unreadCount !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
              <NotificationFilter
                currentFilter={filterType}
                onFilterChange={setFilterType}
                counts={filterCounts}
              />
            </div>
          </CardHeader>
          <Separator />
          <CardContent className="p-0">
            {filteredNotifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">
                  {filterType === "all"
                    ? "No notifications"
                    : `No ${filterType} notifications`}
                </p>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-1 p-2">
                  {filteredNotifications.map((notification) => {
                    // Find related loan for EMI notifications
                    const relatedLoan =
                      notification.type === "emi_reminder" &&
                      notification.relatedId
                        ? loans.find(
                            (loan) => loan.id === notification.relatedId,
                          )
                        : undefined;

                    // Use enhanced EMI notification for EMI reminders
                    if (
                      notification.type === "emi_reminder" &&
                      relatedLoan &&
                      onMarkEmiPaid
                    ) {
                      return (
                        <EmiNotificationItem
                          key={notification.id}
                          notification={notification}
                          loan={relatedLoan}
                          onMarkEmiPaid={onMarkEmiPaid}
                          onDismiss={handleDelete}
                          onMarkAsRead={handleMarkAsRead}
                        />
                      );
                    }

                    // Regular notification rendering
                    return (
                      <div
                        key={notification.id}
                        className={`
                          relative p-3 rounded-lg border-l-4 transition-colors
                          ${getNotificationColor(notification.type)}
                          ${!notification.isRead ? "bg-opacity-80" : "bg-opacity-40"}
                        `}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <h4
                                  className={`text-sm font-medium ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}
                                >
                                  {notification.title}
                                </h4>
                                <p
                                  className={`text-xs mt-1 ${!notification.isRead ? "text-gray-700" : "text-gray-600"}`}
                                >
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                  {format(
                                    new Date(notification.createdAt),
                                    "MMM dd, yyyy • h:mm a",
                                  )}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                {!notification.isRead && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                      handleMarkAsRead(notification.id)
                                    }
                                    className="h-6 w-6 hover:bg-white/50"
                                  >
                                    <Check className="w-3 h-3" />
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDelete(notification.id)}
                                  className="h-6 w-6 hover:bg-red-100 hover:text-red-600"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            {!notification.isRead && (
                              <div className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationCenter;
