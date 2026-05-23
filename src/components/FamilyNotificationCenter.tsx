import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Bell,
  BellRing,
  Check,
  CheckCircle,
  X,
  Settings,
  Mail,
  Calendar,
  DollarSign,
  Target,
  Users,
  AlertTriangle,
  Gift,
  TrendingUp,
  Clock,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { useToast } from "@/hooks/use-toast";
import { User } from "@supabase/supabase-js";
import { format, isToday, isYesterday } from "date-fns";

interface FamilyNotificationCenterProps {
  user: User;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FamilyNotification {
  id: string;
  type:
    | "budget_alert"
    | "expense_approval"
    | "goal_milestone"
    | "payment_reminder"
    | "member_activity"
    | "transfer_received";
  title: string;
  message: string;
  priority: "low" | "medium" | "high";
  is_read: boolean;
  action_required: boolean;
  action_url?: string;
  created_at: string;
  metadata?: Record<string, any>;
}

const FamilyNotificationCenter: React.FC<FamilyNotificationCenterProps> = ({
  user,
  isOpen,
  onOpenChange,
}) => {
  const { familyMembers, sharedBudgets, sharedGoals } = useFamilyContext();
  const [notifications, setNotifications] = useState<FamilyNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    email_budget_alerts: true,
    email_goal_milestones: true,
    email_transfer_notifications: true,
    email_due_date_reminders: true,
    push_budget_alerts: true,
    push_goal_milestones: true,
    push_transfer_notifications: true,
    push_due_date_reminders: true,
  });
  const { toast } = useToast();

  // Mock notifications for demonstration
  useEffect(() => {
    const mockNotifications: FamilyNotification[] = [
      {
        id: "1",
        type: "budget_alert",
        title: "Budget Alert: Food Budget",
        message:
          "Your Food budget has reached 90% of the limit (₹9,000 of ₹10,000)",
        priority: "high",
        is_read: false,
        action_required: false,
        created_at: new Date().toISOString(),
        metadata: { budget_id: "budget1", percentage: 90 },
      },
      {
        id: "2",
        type: "goal_milestone",
        title: "Goal Milestone: Vacation Fund",
        message:
          "Congratulations! Your family vacation goal has reached 75% completion",
        priority: "medium",
        is_read: false,
        action_required: false,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        metadata: { goal_id: "goal1", percentage: 75 },
      },
      {
        id: "3",
        type: "transfer_received",
        title: "Money Received",
        message: "You received ₹1,500 from John for grocery expenses",
        priority: "medium",
        is_read: true,
        action_required: false,
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        metadata: { amount: 1500, from_user: "john" },
      },
      {
        id: "4",
        type: "member_activity",
        title: "New Budget Created",
        message: 'Sarah created a new budget "Monthly Groceries" for ₹15,000',
        priority: "low",
        is_read: true,
        action_required: false,
        created_at: new Date(
          Date.now() - 2 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        metadata: { created_by: "sarah", budget_name: "Monthly Groceries" },
      },
      {
        id: "5",
        type: "payment_reminder",
        title: "Payment Due Soon",
        message: "Family loan payment of ₹5,000 is due in 2 days",
        priority: "high",
        is_read: false,
        action_required: true,
        action_url: "/family/loans",
        created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        metadata: { loan_id: "loan1", amount: 5000, days_until_due: 2 },
      },
    ];

    setNotifications(mockNotifications);
    setUnreadCount(mockNotifications.filter((n) => !n.is_read).length);
  }, []);

  const getNotificationIcon = (type: FamilyNotification["type"]) => {
    switch (type) {
      case "budget_alert":
        return <AlertTriangle className="w-4 h-4" />;
      case "goal_milestone":
        return <Target className="w-4 h-4" />;
      case "transfer_received":
        return <DollarSign className="w-4 h-4" />;
      case "member_activity":
        return <Users className="w-4 h-4" />;
      case "payment_reminder":
        return <Calendar className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getNotificationColor = (
    type: FamilyNotification["type"],
    priority: FamilyNotification["priority"],
  ) => {
    if (priority === "high") return "text-red-600 bg-red-100";
    if (priority === "medium") return "text-yellow-600 bg-yellow-100";

    switch (type) {
      case "budget_alert":
        return "text-orange-600 bg-orange-100";
      case "goal_milestone":
        return "text-green-600 bg-green-100";
      case "transfer_received":
        return "text-blue-600 bg-blue-100";
      case "member_activity":
        return "text-purple-600 bg-purple-100";
      case "payment_reminder":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getPriorityBadge = (priority: FamilyNotification["priority"]) => {
    switch (priority) {
      case "high":
        return (
          <Badge variant="destructive" className="text-xs">
            High
          </Badge>
        );
      case "medium":
        return <Badge className="text-xs bg-yellow-500">Medium</Badge>;
      case "low":
        return (
          <Badge variant="outline" className="text-xs">
            Low
          </Badge>
        );
    }
  };

  const formatNotificationTime = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return format(date, "h:mm a");
    } else if (isYesterday(date)) {
      return "Yesterday";
    } else {
      return format(date, "MMM dd");
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const dismissNotification = (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    const notification = notifications.find((n) => n.id === notificationId);
    if (notification && !notification.is_read) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.is_read);
  const readNotifications = notifications.filter((n) => n.is_read);

  return (
    <>
      {/* Notification Bell Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onOpenChange(true)}
        className="relative"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full text-xs p-0 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Panel */}
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <BellRing className="w-5 h-5" />
                Family Notifications
                {unreadCount > 0 && (
                  <Badge className="ml-2">{unreadCount} unread</Badge>
                )}
              </DialogTitle>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={markAllAsRead}
                    className="text-xs"
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Mark all read
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSettings(true)}
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="unread" className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
                <TabsTrigger value="all">
                  All ({notifications.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent
                value="unread"
                className="flex-1 overflow-y-auto mt-4"
              >
                {unreadNotifications.length > 0 ? (
                  <div className="space-y-3">
                    {unreadNotifications.map((notification) => (
                      <Card
                        key={notification.id}
                        className="hover:shadow-md transition-shadow"
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${getNotificationColor(notification.type, notification.priority)}`}
                              >
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium text-sm">
                                    {notification.title}
                                  </h4>
                                  {getPriorityBadge(notification.priority)}
                                </div>
                                <p className="text-sm text-gray-600 mb-2">
                                  {notification.message}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatNotificationTime(
                                      notification.created_at,
                                    )}
                                  </span>
                                  {notification.action_required && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      Action Required
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markAsRead(notification.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  dismissNotification(notification.id)
                                }
                                className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                    <p className="text-gray-500">All caught up!</p>
                    <p className="text-sm text-gray-400">
                      No unread notifications
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="all" className="flex-1 overflow-y-auto mt-4">
                {notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.map((notification) => (
                      <Card
                        key={notification.id}
                        className={`hover:shadow-md transition-shadow ${
                          notification.is_read ? "opacity-60" : ""
                        }`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${getNotificationColor(notification.type, notification.priority)}`}
                              >
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium text-sm">
                                    {notification.title}
                                  </h4>
                                  {getPriorityBadge(notification.priority)}
                                  {notification.is_read && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      Read
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600 mb-2">
                                  {notification.message}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatNotificationTime(
                                      notification.created_at,
                                    )}
                                  </span>
                                  {notification.action_required && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      Action Required
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              {!notification.is_read && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => markAsRead(notification.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  dismissNotification(notification.id)
                                }
                                className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No notifications yet</p>
                    <p className="text-sm text-gray-400">
                      Family notifications will appear here
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notification Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Notification Settings
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email Notifications
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-budget">Budget alerts</Label>
                  <Switch
                    id="email-budget"
                    checked={notificationSettings.email_budget_alerts}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        email_budget_alerts: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-goals">Goal milestones</Label>
                  <Switch
                    id="email-goals"
                    checked={notificationSettings.email_goal_milestones}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        email_goal_milestones: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-transfers">Money transfers</Label>
                  <Switch
                    id="email-transfers"
                    checked={notificationSettings.email_transfer_notifications}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        email_transfer_notifications: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-reminders">Due date reminders</Label>
                  <Switch
                    id="email-reminders"
                    checked={notificationSettings.email_due_date_reminders}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        email_due_date_reminders: checked,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Push Notifications
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="push-budget">Budget alerts</Label>
                  <Switch
                    id="push-budget"
                    checked={notificationSettings.push_budget_alerts}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        push_budget_alerts: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="push-goals">Goal milestones</Label>
                  <Switch
                    id="push-goals"
                    checked={notificationSettings.push_goal_milestones}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        push_goal_milestones: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="push-transfers">Money transfers</Label>
                  <Switch
                    id="push-transfers"
                    checked={notificationSettings.push_transfer_notifications}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        push_transfer_notifications: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="push-reminders">Due date reminders</Label>
                  <Switch
                    id="push-reminders"
                    checked={notificationSettings.push_due_date_reminders}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        push_due_date_reminders: checked,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowSettings(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  toast({
                    title: "Settings Saved",
                    description:
                      "Your notification preferences have been updated.",
                  });
                  setShowSettings(false);
                }}
                className="flex-1"
              >
                Save Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FamilyNotificationCenter;
