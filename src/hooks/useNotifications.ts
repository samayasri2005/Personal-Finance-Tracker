import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Notification {
  id: string;
  userId: string;
  type:
    | "due_date"
    | "emi_reminder"
    | "budget_warning"
    | "goal_milestone"
    | "credit_limit_warning"
    | "general";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  scheduledFor?: string;
  relatedId?: string; // For relating to loans, goals, etc.
  metadata?: Record<string, any>;
}

export const useNotifications = (user: User | null) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Initialize empty notifications - only show real notifications created by the app
  const initializeNotifications = (): Notification[] => {
    return [];
  };

  // Load notifications
  const loadNotifications = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // Initialize with empty notifications - only real notifications will be shown
      // Notifications are created by the notification service based on actual data
      const initialNotifications = initializeNotifications();
      setNotifications(initialNotifications);
    } catch (error: any) {
      console.error("Error loading notifications:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      // Update local state
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      // In a real implementation, this would update the database
      console.log("Marking notification as read:", notificationId);
    } catch (error: any) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      setNotifications((prev) =>
        prev.map((notification) => ({ ...notification, isRead: true })),
      );

      console.log("Marking all notifications as read");
    } catch (error: any) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId: string) => {
    try {
      setNotifications((prev) =>
        prev.filter((notification) => notification.id !== notificationId),
      );

      console.log("Deleting notification:", notificationId);
    } catch (error: any) {
      console.error("Error deleting notification:", error);
    }
  };

  // Create new notification
  const createNotification = async (
    notificationData: Omit<Notification, "id" | "userId" | "createdAt">,
  ) => {
    if (!user) return;

    try {
      const newNotification: Notification = {
        ...notificationData,
        id: Date.now().toString(),
        userId: user.id,
        createdAt: new Date().toISOString(),
      };

      setNotifications((prev) => [newNotification, ...prev]);

      console.log("Created notification:", newNotification);
      return newNotification;
    } catch (error: any) {
      console.error("Error creating notification:", error);
      throw error;
    }
  };

  // Calculate unread count
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
  };
};
