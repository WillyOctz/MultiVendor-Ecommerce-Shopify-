"use client";

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';

interface SaleData {
  sellerId: string;
  sellerName: string;
  totalSales: number;
  totalRevenue: number;
  orderCount: number;
  customerCount: number;
}

interface UserAnalytics {
  totalUsers: number;
  activeBuyers: number;
  totalPurchases: number;
  averageOrderValue: number;
  monthlyGrowth: number;
}

interface SalesChartProps {
  timeframe?: "day" | "week" | "month" | "year";
  className?: string;
}

const SaleCharts: React.FC<SalesChartProps> = ({
  timeframe = "month",
  className = "",
}) => {
  const [sellerSales, setSellerSales] = useState<SaleData[]>([]);
  const [UserAnalytics, setUserAnalytics] = useState<UserAnalytics | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"sellers" | "users" | "revenue">(
    "sellers"
  );

  // using a mock data - will be replaced with real data ASAP
  useEffect(() => {
    const fetchSalesData = async () => {
      setLoading(true);

      // simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const mockSellerData: SaleData[] = [
        {
          sellerId: "1",
          sellerName: "Fashion Hub",
          totalSales: 15420,
          totalRevenue: 12500,
          orderCount: 89,
          customerCount: 67,
        },
        {
          sellerId: "2",
          sellerName: "Tech Store",
          totalSales: 23450,
          totalRevenue: 18700,
          orderCount: 112,
          customerCount: 94,
        },
        {
          sellerId: "3",
          sellerName: "Home Essentials",
          totalSales: 9870,
          totalRevenue: 8200,
          orderCount: 45,
          customerCount: 38,
        },
        {
          sellerId: "4",
          sellerName: "Sports Gear",
          totalSales: 15670,
          totalRevenue: 13200,
          orderCount: 78,
          customerCount: 62,
        },
        {
          sellerId: "5",
          sellerName: "Beauty Corner",
          totalSales: 8760,
          totalRevenue: 7100,
          orderCount: 42,
          customerCount: 35,
        },
      ];

      const mockUserAnalytics: UserAnalytics = {
        totalUsers: 1250,
        activeBuyers: 320,
        totalPurchases: 856,
        averageOrderValue: 145.5,
        monthlyGrowth: 12.5,
      };

      setSellerSales(mockSellerData);
      setUserAnalytics(mockUserAnalytics);
      setLoading(false);
    };
    fetchSalesData;
  }, [timeframe]);

  // Colors for charts
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];
  const REVENUE_COLORS = ["#8884D8", "#82CA9D"];

  // Process data for different chart types
  const revenueTrendData = [
    { month: "Jan", revenue: 4000, orders: 24 },
    { month: "Feb", revenue: 3000, orders: 13 },
    { month: "Mar", revenue: 2000, orders: 98 },
    { month: "Apr", revenue: 2780, orders: 39 },
    { month: "May", revenue: 1890, orders: 48 },
    { month: "Jun", revenue: 2390, orders: 38 },
    { month: "Jul", revenue: 3490, orders: 43 },
  ];

  const userPurchaseData = [
    { range: "1-2", users: 400, percentage: 40 },
    { range: "3-5", users: 300, percentage: 30 },
    { range: "6-10", users: 200, percentage: 20 },
    { range: "10+", users: 100, percentage: 10 },
  ];

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Sales Analytics</h2>
          <p className="text-gray-600">Overview of seller performance and user purchases</p>
        </div>
        <div className="flex items-center space-x-2 mt-2 sm:mt-0">
          <select 
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={timeframe}
            onChange={(e) => {/* Handle timeframe change */}}
          >
            <option value="day">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === 'sellers'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('sellers')}
        >
          Seller Performance
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === 'users'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('users')}
        >
          User Analytics
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === 'revenue'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('revenue')}
        >
          Revenue Trends
        </button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Seller Performance Chart */}
          {activeTab === 'sellers' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Top Sellers by Revenue</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sellerSales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sellerName" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => [`$${value}`, 'Revenue']}
                  />
                  <Legend />
                  <Bar dataKey="totalRevenue" fill="#0088FE" name="Revenue" />
                  <Bar dataKey="orderCount" fill="#00C49F" name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* User Purchase Distribution */}
          {activeTab === 'users' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Purchase Frequency Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={userPurchaseData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ range, percentage }) => `${range} purchases: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="users"
                  >
                    {userPurchaseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Revenue Trend Chart */}
          {activeTab === 'revenue' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Revenue & Orders Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={revenueTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stackId="1" stroke="#8884d8" fill="#8884d8" name="Revenue" />
                  <Area type="monotone" dataKey="orders" stackId="2" stroke="#82ca9d" fill="#82ca9d" name="Orders" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-blue-600 text-sm font-medium">Total Revenue</div>
              <div className="text-2xl font-bold text-gray-800">
                ${sellerSales.reduce((sum, seller) => sum + seller.totalRevenue, 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-green-600 text-sm font-medium">Total Orders</div>
              <div className="text-2xl font-bold text-gray-800">
                {sellerSales.reduce((sum, seller) => sum + seller.orderCount, 0)}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Seller List */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">Seller Rankings</h3>
            <div className="space-y-3">
              {sellerSales
                .sort((a, b) => b.totalRevenue - a.totalRevenue)
                .map((seller, index) => (
                  <div key={seller.sellerId} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="ml-3">
                        <div className="font-medium text-gray-800">{seller.sellerName}</div>
                        <div className="text-sm text-gray-500">{seller.orderCount} orders</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-800">${seller.totalRevenue.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">{seller.customerCount} customers</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* User Analytics Summary */}
          {UserAnalytics && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">User Insights</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-600">Total Registered Users</span>
                  <span className="font-semibold">{UserAnalytics.totalUsers}</span>
                </div>
                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-600">Active Buyers</span>
                  <span className="font-semibold text-green-600">{UserAnalytics.activeBuyers}</span>
                </div>
                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-600">Total Purchases</span>
                  <span className="font-semibold">{UserAnalytics.totalPurchases}</span>
                </div>
                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-600">Avg Order Value</span>
                  <span className="font-semibold">${UserAnalytics.averageOrderValue}</span>
                </div>
                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-600">Monthly Growth</span>
                  <span className="font-semibold text-green-600">+{UserAnalytics.monthlyGrowth}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Performance Metrics */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">Platform Metrics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round(sellerSales.reduce((sum, seller) => sum + seller.totalRevenue, 0) / sellerSales.reduce((sum, seller) => sum + seller.orderCount, 1))}
                </div>
                <div className="text-sm text-gray-600">Avg Revenue/Order</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {sellerSales.length}
                </div>
                <div className="text-sm text-gray-600">Active Sellers</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaleCharts;
