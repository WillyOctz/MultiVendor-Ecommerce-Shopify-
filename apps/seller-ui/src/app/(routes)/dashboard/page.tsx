"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import { format, subMonths } from "date-fns";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  DollarSign,
  Eye,
  Loader2,
  MapPin,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import React from "react";

// static data for device usage only
const STATIC_DEVICE_USAGE = [
  { device: "Mobile", percentage: 65, users: 3250 },
  { device: "Desktop", percentage: 25, users: 1250 },
  { device: "Tablet", percentage: 10, users: 500 },
];

const SellerDashboard = () => {
  // fetch seller dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["seller-dashboard"],
    queryFn: async () => {
      const res = await axiosInstance.get("/order/api/seller-dashboard-data");
      return res.data.data;
    },
  });

  // fetch seller orders
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["seller-orders"],
    queryFn: async () => {
      const res = await axiosInstance.get("/order/api/get-seller-orders");
      return res.data.orders;
    },
  });

  // fetch shop analytics
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ["shop-analytics"],
    queryFn: async () => {
      const res = await axiosInstance.get("/product/api/shop-analytics");
      return res.data;
    },
  });

  const isLoading = dashboardLoading || ordersLoading || analyticsLoading;

  // calculating stats from real data
  const stats = [
    {
      title: "Total Revenue",
      value: `${(dashboardData?.totalRevenue || 0).toLocaleString()}`,
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
      color: "text-green-500 bg-green-100",
    },
    {
      title: "Total Orders",
      value: (dashboardData?.totalOrders || 0).toLocaleString(),
      change: "+8.2%",
      trend: "up",
      icon: ShoppingBag,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "Total Customers",
      value: (dashboardData?.totalCustomers || 0).toLocaleString(),
      change: "+15.3%",
      trend: "up",
      icon: Users,
      color: "text-purple-600 bg-purple-100",
    },
    {
      title: "Avg. Order Value",
      value: dashboardData?.totalOrders
        ? `${(dashboardData.totalRevenue / dashboardData.totalOrders).toFixed(
            2
          )}`
        : "$0.00",
      change: "+5.2%",
      trend: "up",
      icon: TrendingUp,
      color: "text-orange-600 bg-orange-100",
    },
  ];

  // Generate a revenue data from orders (last 6 months)
  const generateRevenueData = () => {
    if (!ordersData) return [];

    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = subMonths(now, i);
      const monthKey = format(date, "MMM");

      const monthlyRevenue = ordersData
        .filter(
          (order: any) =>
            format(new Date(order.createdAt), "MMM  yyyy") ===
            format(date, "MMM yyyy")
        )
        .reduce((sum: number, order: any) => sum + order.total, 0);

      months.push({
        month: monthKey,
        revenue: monthlyRevenue,
      });
    }

    return months;
  };

  // get visitor distribution from user analytics
  const getVisitorDistribution = () => {
    if (!analyticsData?.userAnalytics) return [];

    // this is also need to be dynamic, for now it will be static
    return [
      { country: "United States", visitors: 2500, percentage: 35 },
      { country: "United Kingdom", visitors: 1200, percentage: 17 },
      { country: "Canada", visitors: 800, percentage: 11 },
      { country: "Australia", visitors: 700, percentage: 10 },
      { country: "Germany", visitors: 600, percentage: 8 },
      { country: "Others", visitors: 1200, percentage: 19 },
    ];
  };

  // get top products from products analytics
  const getTopProducts = () => {
    if (!analyticsData?.productAnalytics) return [];

    // this would also need to be dynamic but need from the tracking system result, for now it will be statics
    return [
      { name: "Wireless Headphones", sales: 234, revenue: 12500 },
      { name: "Smart Watch", sales: 189, revenue: 9800 },
      { name: "Laptop Stand", sales: 156, revenue: 6200 },
      { name: "Phone Case", sales: 142, revenue: 2850 },
      { name: "USB Cable", sales: 128, revenue: 1920 },
    ];
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-800";
      case "paid":
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "shipped":
      case "outfordelivery":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
      case "ordered":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const revenueData = generateRevenueData();
  const visitorDistribution = getVisitorDistribution();
  const topProducts = getTopProducts();
  const recentOrders = ordersData?.slice(0, 5) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-600 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Seller Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's the recent data for today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <div
                    className={`flex items-center mt-2 text-sm ${
                      stat.trend === "up" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {stat.trend === "up" ? (
                      <ArrowUp className="w-4 h-4 mr-1" />
                    ) : (
                      <ArrowDown className="w-4 h-4 mr-1" />
                    )}
                    {stat.change} from last month
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Revenue Overview (Last 6 Months)
              </h3>
              <Calendar className="w-5 h-5 text-gray-500" />
            </div>
            <div className="h-64">
              {revenueData.length > 0 ? (
                <div className="flex items-end justify-between h-48 gap-2">
                  {revenueData.map((item, index) => {
                    const maxRevenue = Math.max(
                      ...revenueData.map((r) => r.revenue)
                    );
                    const heightPercentage =
                      maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;

                    return (
                      <div
                        key={index}
                        className="flex flex-col items-center flex-1"
                      >
                        <div
                          className="w-full bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg transition-all hover:from-blue-600 hover:to-blue-700"
                          style={{ height: `${heightPercentage}` }}
                        />
                        <span className="text-xs text-gray-600 mt-2">
                          {item.month}
                        </span>
                        <span className="text-xs font-medium text-gray-900">
                          ${item.revenue.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  No Revenue data available
                </div>
              )}
            </div>
          </div>

          {/* Device Usage (static) */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Device Usage
            </h3>
            <div className="space-y-4">
              {STATIC_DEVICE_USAGE.map((device, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <span className="font-medium text-gray-700">
                        {device.device.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {device.device}
                      </p>
                      <p className="text-sm text-gray-600">
                        {device.users.toLocaleString()} users
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {device.percentage}%
                    </p>
                    <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="bg-blue-600 h-2 rounded-full transitioin-all"
                        style={{ width: `${device.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Visitor Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Visitor Distribution
              </h3>
              <MapPin className="w-5 h-5 text-gray-500" />
            </div>
            <div className="space-y-3">
              {visitorDistribution.map((country, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">
                        {country.country.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium text-gray-900">
                      {country.country}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-gray-900">
                      {country.percentage}%
                    </span>
                    <p className="text-sm text-gray-600">
                      {country.visitors.toLocaleString()} Visitors
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-xl p-6 shadown-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Orders
              </h3>
              <Package className="w-5 h-5 text-gray-500" />
            </div>
            <div className="space-y-4">
              {recentOrders.length > 0 ? (
                recentOrders.map((order: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        #{order.id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.user?.name || "Customer"} •{" "}
                        {order.items?.length || 0} items
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        ${order.total?.toFixed(2)}
                      </p>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No Recent Orders
                </div>
              )}
            </div>
            <button
              onClick={() => (window.location.href = "/dashboard/orders")}
              className="w-full mt-4 py-2 text-blue-600 hover:text-blue-700 font-medium transition"
            >
              View All Orders
            </button>
          </div>
        </div>

        {/*  Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Top Products */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Top Products
            </h3>
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">
                    {product.name}
                  </span>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {product.sales} sales
                    </p>
                    <p className="text-xs text-gray-600">
                      ${product.revenue.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Statistics */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Order Statistics
            </h3>
            <div className="space-y-4">
              {[
                {
                  metric: "Pending Orders",
                  value:
                    ordersData?.filter((o: any) => o.status === "pending")
                      .length || 0,
                },
                {
                  metric: "Processing Orders",
                  value:
                    ordersData?.filter((o: any) =>
                      ["paid", "packed", "shipped"].includes(o.status)
                    ).length || 0,
                },
                {
                  metric: "Delivered Orders",
                  value:
                    ordersData?.filter((o: any) => o.status === "delivered")
                      .length || 0,
                },
                {
                  metric: "Total Items Sold",
                  value:
                    ordersData?.reduce(
                      (sum: number, order: any) =>
                        sum + (order.items?.length || 0),
                      0
                    ) || 0,
                },
              ].map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-700">{item.metric}</span>
                  <p className="font-semibold text-gray-600">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              {[
                {
                  label: "Add New Product",
                  icon: Package,
                  action: "/dashboard/create-product",
                },
                {
                  label: "Manage Orders",
                  icon: ShoppingBag,
                  action: "/dashboard/orders",
                },
                {
                  label: "Store Settings",
                  icon: Eye,
                  action: "/dashboard/settings",
                },
              ].map((action, index) => (
                <button
                  key={index}
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition"
                  onClick={() => (window.location.href = action.action)}
                >
                  <action.icon className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-900">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
