"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  Clock,
  Eye,
  Filter,
  Mail,
  RefreshCcw,
  Search,
  ShoppingCart,
  Star,
  Trash2,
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

const InboxPage = () => {
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    []
  );
  const [filter, setFilter] = useState<"all" | "unread" | "orders" | "system">(
    "all"
  );
  const [searchTerm, setSearchTerm] = useState("");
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
    mutationFn: async (notificationIds: string[]) => {
      await Promise.all(
        notificationIds.map((id) =>
          axiosInstance.put(`/product/api/${id}/read`)
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-notifications"] });
      setSelectedNotifications([]);
      toast.success("Notifications marked as read");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to mark notifications as read"
      );
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await axiosInstance.put("/product/api/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-notifications"] });
      setSelectedNotifications([]);
      toast.success("All notifications marked as read");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to mark all as read"
      );
    },
  });

  // delete notifications mutation
  const deleteNotificationsMutation = useMutation({
    mutationFn: async (notificationIds: string[]) => {
      await Promise.all(
        notificationIds.map((id) =>
          axiosInstance.delete(`/product/api/delete-seller-notification/${id}`)
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-notifications"] });
      setSelectedNotifications([]);
      toast.success("Notifications deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to delete notifications"
      );
    },
  });

  const handleSelectNotification = (notificationId: string) => {
    setSelectedNotifications((prev) =>
      prev.includes(notificationId)
        ? prev.filter((id) => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(
        filteredNotifications.map((n: Notifications) => n.id)
      );
    }
  };

  const handleMarkAllAsRead = () => {
    markAsReadMutation.mutate(selectedNotifications);
  };

  const handleMarkAsRead = (notificationIds: string[]) => {
    markAsReadMutation.mutate(notificationIds);
  };

  const handleDeleteNotifications = (notificationIds: string[]) => {
    if (
      confirm("Are you sure you want to delete the selected notifications?")
    ) {
      deleteNotificationsMutation.mutate(notificationIds);
    }
  };

  const handleNotificationClick = (notification: Notifications) => {
    if (!notification.isRead) {
      handleMarkAsRead([notification.id]);
    }

    if (notification.redirect_link) {
      window.open(notification.redirect_link, "_blank");
    }
  };

  // Filter and search notifications
  const filteredNotifications = notifications?.filter(
    (notification: Notifications) => {
      // Apply type filter
      if (filter === "unread" && notification.isRead) return false;
      if (filter === "orders" && notification.type !== "Order") return false;
      if (filter === "system" && notification.type !== "System") return false;

      // Apply search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          notification.title.toLowerCase().includes(searchLower) ||
          notification.message.toLowerCase().includes(searchLower)
        );
      }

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
        return <Mail className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return "bg-red-100 text-red-800 border-red-200";
      case "High":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Order":
        return "text-blue-600 bg-blue-50";
      case "System":
        return "text-yellow-600 bg-yellow-50";
      case "Promotion":
        return "text-green-600 bg-green-50";
      case "Alert":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-gray-600 text-lg">Loading inbox...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-red-500 text-lg">Error loading inbox</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-2">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
                <p className="text-gray-600">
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
                    <Eye className="w-4 h-4" />
                  )}
                  Mark all as read
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                {[
                  { key: "all", label: "All" },
                  { key: "unread", label: "Unread" },
                  { key: "orders", label: "Orders" },
                  { key: "system", label: "System" },
                ].map((filterOption) => (
                  <button
                    key={filterOption.key}
                    onClick={() => setFilter(filterOption.key as any)}
                    className={`px-3 py-1 rounded-lg text-sm transition ${
                      filter === filterOption.key
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {filterOption.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedNotifications.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {selectedNotifications.length} selected
                </span>
                <button
                  onClick={() => handleMarkAsRead(selectedNotifications)}
                  className="flex items-center gap-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
                >
                  <Eye className="w-3 h-3" /> Mark read
                </button>
                <button
                  onClick={() =>
                    handleDeleteNotifications(selectedNotifications)
                  }
                  className="flex items-center gap-1 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredNotifications?.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-500 mb-2">
                No messages
              </h3>
              <p className="text-gray-400">
                {searchTerm || filter !== "all"
                  ? "No messages match your search criteria."
                  : "Your inbox is empty"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredNotifications?.map((notification: Notifications) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 p-4 hover:bg-gray-50 cursor-pointer transition ${
                    !notification.isRead ? "bg-blue-50" : ""
                  } ${selectedNotifications.includes(notification.id)}`}
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleSelectNotification(notification.id);
                    }}
                    className="mt-1.5"
                  />

                  {/* Icon */}
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3
                        className={`font-semibold truncate ${
                          notification.isRead
                            ? "text-gray-700"
                            : "text-gray-900"
                        }`}
                      >
                        {notification.title}
                      </h3>
                      {!notification.isRead && (
                        <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                          New
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full border ${getPriorityColor(
                          notification.priority
                        )}`}
                      >
                        {notification.priority}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full ${getTypeColor(
                          notification.type
                        )}`}
                      >
                        {notification.type}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2 line-clamp-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                      <span>
                        {format(
                          new Date(notification.createdAt),
                          "MMM dd, yyyy · hh:mm a"
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {notification.redirect_link && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation;
                          window.open(notification.redirect_link, "_blank");
                        }}
                        className="p-1 text-gray-400 hover:text-gray-600 transition"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Select All Footer */}
        {filteredNotifications && filteredNotifications.length > 0 && (
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={
                  selectedNotifications.length === filteredNotifications.length
                }
                onChange={handleSelectAll}
                className="rounded"
              />
              <span className="text-sm text-gray-600">
                Select all {filteredNotifications.length} messages
              </span>
            </div>
            <div className="text-sm text-gray-500">
              Showing {filteredNotifications.length} of {notifications?.length}{" "}
              messages
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InboxPage;
