"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle,
  Clock,
  Eye,
  Filter,
  Loader2,
  Package,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { format } from "date-fns";

interface Order {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    price: number;
    selectedOptions: any;
    product?: {
      id: string;
      title: string;
      images: Array<{ url: string }>;
    };
  }>;
  shop?: {
    id: string;
    name: string;
  };
}

const OrderTable = () => {
  const [filter, setFilter] = useState<
    "all" | "pending" | "processing" | "delivered" | "cancelled"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");

  // fetch user orders
  const {
    data: orders,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user-orders"],
    queryFn: async () => {
      const res = await axiosInstance.get("c");
      return res.data.orders;
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
      case "ordered":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "paid":
      case "packed":
      case "shipped":
      case "outfordelivery":
        return <Truck className="w-4 h-4 text-blue-500" />;
      case "delivered":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
      case "ordered":
        return "bg-yellow-100 text-yellow-800";
      case "paid":
      case "packed":
      case "shipped":
      case "outfordelivery":
        return "bg-blue-100 text-blue-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  // Filter orders
  const filteredOrders = orders?.filter((order: Order) => {
    // Apply status filter
    if (filter !== "all") {
      if (
        filter === "pending" &&
        !["pending", "ordered"].includes(order.status.toLowerCase())
      ) {
        return false;
      }

      if (
        filter === "processing" &&
        !["paid", "packed", "shipped", "outfordelivery"].includes(
          order.status.toLowerCase()
        )
      ) {
        return false;
      }

      if (
        filter === "delivered" &&
        order.status.toLowerCase() !== "delivered"
      ) {
        return false;
      }

      if (
        filter === "cancelled" &&
        order.status.toLowerCase() !== "cancelled"
      ) {
        return false;
      }
    }

    // Apply searching filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        order.id.toLowerCase().includes(searchLower) ||
        order.items.some((item) =>
          item.product?.title.toLowerCase().includes(searchLower)
        ) ||
        order.shop?.name.toLowerCase().includes(searchLower)
      );
    }

    return true;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading orders...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-800">
        Error loading orders. Please try again.
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-8">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">
          No orders yet
        </h3>
        <p className="text-gray-500 mb-4">
          Start shopping to see your orders here
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Package className="w-4 h-4" />
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <div className="flex flex-warp gap-1">
            {[
              { key: "all", label: "All" },
              { key: "pending", label: "Pending" },
              { key: "processing", label: "Processing" },
              { key: "delivered", label: "Delivered" },
              { key: "cancelled", label: "Cancelled" },
            ].map((filterOption) => (
              <button
                key={filterOption.key}
                onClick={() => setFilter(filterOption.key as any)}
                className={`px-3 py-1 rounded-full text-sm transition ${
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders?.map((order: Order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      #{order.id.slice(-8).toUpperCase()}
                    </div>
                    {order.shop && (
                      <div className="text-sm text-gray-500">
                        From: {order.shop.name}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex items-center gap-2">
                      {order.items.slice(0, 2).map((item, index) => (
                        <div key={item.id} className="relative">
                          <Image
                            src={item.product?.images[0]?.url || "Undefined"}
                            alt={item.product?.title || "Product"}
                            width={40}
                            height={40}
                            className="rounded border border-gray-200"
                          />
                          {index === 0 && order.items.length > 2 && (
                            <div className="absolute -top-1 -right-1 bg-gray-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              +{order.items.length - 2}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {order.items.length} item
                      {order.items.length > 1 ? "s" : ""}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">
                      ${order.total.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace_nowrap">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(order.status)}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {format(new Date(order.createdAt), "MMM dd, yyyy")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link
                      href={`/order/${order.id}`}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-900 transition"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders?.length === 0 && (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">
              No orders match your current filters
            </p>
          </div>
        )}
      </div>

      {/* Order Status */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {orders.length}
          </div>
          <div className="text-sm text-gray-500">Total Orders</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {
              orders.filter((o: Order) =>
                ["pending", "ordered"].includes(o.status.toLowerCase())
              ).length
            }
          </div>
          <div className="text-sm text-gray-500">Pending</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {
              orders.filter((o: Order) =>
                ["paid", "packed", "shipped", "outfordelivery"].includes(
                  o.status.toLowerCase()
                )
              ).length
            }
          </div>
          <div className="text-sm text-gray-500">Processing</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
          <div className="text-2xl font-bold text-green-600">
            {
              orders.filter(
                (o: Order) => o.status.toLowerCase() === "delivered"
              ).length
            }
          </div>
          <div className="text-sm text-gray-500">Delivered</div>
        </div>
      </div>
    </div>
  );
};

export default OrderTable;
