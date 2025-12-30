"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Bell,
  CheckCircle,
  Eye,
  Filter,
  RefreshCcw,
  ShoppingCart,
  Star,
} from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";

interface Notifications {
  id: string;
  title: string;
  message: string;
  type: "Order" | "System" | "Promotion" | "Alert";
  isRead: boolean;
  redirect_link?: string;
  image?: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  createdAt: string;
  creatorId: string;
  receiverId: string;
}

const NotificationPage = () => {
  const [filter, setFilter] = useState<"all" | "unread" | "order" | "system">(
    "all"
  );
  const queryClient = useQueryClient();

  // fetch notifications
  const {
    data: notifications,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["seller-notifications"],
    queryFn: async () => {
      const res = await axiosInstance.get("/product/api/seller-notifications");
      return res.data.notifications;
    },
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await axiosInstance.put(`/product/api/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-notifications"] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to mark as read");
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await axiosInstance.put("/product/api/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-notifications"] });
      toast.success("All notifications marked as read");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to mark all as read"
      );
    },
  });

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleNotificationClick = (notification: Notifications) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    if (notification.redirect_link) {
      window.open(notification.redirect_link, "_blank");
    }
  };

  const filteredNotifications = notifications?.filter(
    (notification: Notifications) => {
      if (filter === "all") return true;
      if (filter === "unread") return !notification.isRead;
      if (filter === "order") return notification.type === "Order";
      if (filter === "system") return notification.type === "System";
      return true;
    }
  );

  const unreadCount =
    notifications?.filter((n: Notifications) => !n.isRead).length || 0;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "Order":
        return <ShoppingCart className="w-5 h-5 text-blue-500" />;
      case "System":
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case "Promotion":
        return <Star className="w-5 h-5 text-green-500" />;
      case "Alert":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return "border-l-red-500";
      case "High":
        return "border-l-orange-500";
      case "Medium":
        return "border-l-yellow-500";
      case "Low":
        return "border-l-green-500";
      default:
        return "border-l-gray-500";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex items-center justify-center">
        <div className="text-white text-lg">Loading Notifications...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex items-center justify-center">
        <div className="text-red-500 text-lg">Error loading notifications</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Notifications</h1>
                <p className="text-gray-400">
                  {unreadCount} unread{" "}
                  {unreadCount === 1 ? "message" : "messages"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  disabled={markAllAsReadMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
                >
                  {markAllAsReadMutation.isPending ? (
                    <RefreshCcw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Mark all as read
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex items-center gap-4 p-4 bg-gray-800 rounded-lg">
            <Filter className="w-5 h-5 text-gray-400" />
            <div className="flex gap-2">
              {[
                { key: "all", label: "All" },
                { key: "unread", label: "Unread" },
                { key: "order", label: "Orders" },
                { key: "system", label: "System" },
              ].map((filterOption) => (
                <button
                  key={filterOption.key}
                  onClick={() => setFilter(filterOption.key as any)}
                  className={`px-4 py-2 rounded-lg transition ${
                    filter === filterOption.key
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  {filterOption.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications?.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">
                No Notifications
              </h3>
              <p className="text-gray-500">
                {filter === "all"
                  ? "You're all caught up!"
                  : `No ${filter} notifications found`}
              </p>
            </div>
          ) : (
            filteredNotifications?.map((notification: Notifications) => (
              <div
                key={notification.id}
                className={`bg-gray-800 rounded-lg border-l-4 ${getPriorityColor(
                  notification.priority
                )} transition hover:bg-gray-750 cursor-pointer ${
                  !notification.isRead ? "ring-2 ring-blue-500/20" : ""
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3
                          className={`font-semibold ${
                            notification.isRead ? "text-gray-300" : "text-white"
                          }`}
                        >
                          {notification.title}
                        </h3>
                        {!notification.isRead && (
                          <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                            New
                          </span>
                        )}
                      </div>
                      <p className="text-gray-300 mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span>
                          {format(
                            new Date(notification.createdAt),
                            "MMM dd, yyyy · hh:mm a"
                          )}
                        </span>
                        <span className="capitalize">{notification.type}</span>
                        <span className="capitalize">
                          {notification.priority} priority
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {notification.redirect_link && (
                        <Eye className="w-4 h-4 text-gray-400 hover:text-white transition" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationPage;
