"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Save,
  Store,
  User,
} from "lucide-react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Input from "../../../../../../../packages/components/inputs";

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPasword, setShowConfirmPassword] = useState(false);

  const queryClient = useQueryClient();

  // fetch seller data
  const { data: seller, isLoading } = useQuery({
    queryKey: ["seller-profile"],
    queryFn: async () => {
      const res = await axiosInstance.get("/api/logged-in-seller");
      return res.data.seller;
    },
  });

  // fetch shop data
  const { data: shop } = useQuery({
    queryKey: ["seller-shop"],
    queryFn: async () => {
      const res = await axiosInstance.get("/api/shop-details");
      return res.data.shop;
    },
  });

  // profile form
  const profileForm = useForm({
    defaultValues: {
      name: seller?.name || "",
      email: seller?.email || "",
      phone_number: seller?.phone_number || "",
      country: seller?.country || "",
    },
  });

  // shop form
  const shopForm = useForm({
    defaultValues: {
      name: shop?.name || "",
      bio: shop?.bio || "",
      address: shop?.address || "",
      opening_hours: shop?.opening_hours || "",
      website: shop?.website || "",
      category: shop?.category || "",
    },
  });

  // password form
  const passwordForm = useForm();

  // update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      return await axiosInstance.put("/api/update-profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-profile"] });
      toast.success("Profile updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update profile");
    },
  });

  // update shop mutation
  const updateShopMutation = useMutation({
    mutationFn: async (data: any) => {
      return await axiosInstance.put("/api/update-shop", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-shop"] });
      toast.success("Shop settings updated successfully!");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to update to shop settings"
      );
    },
  });

  // update password mutation
  const updatePasswordMutation = useMutation({
    mutationFn: async (data: any) => {
      return await axiosInstance.put("/api/update-password", data);
    },
    onSuccess: () => {
      passwordForm.reset();
      toast.success("Password updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update password");
    },
  });

  // update profile
  const onProfileSubmit = (data: any) => {
    updateProfileMutation.mutate(data);
  };

  // update shop
  const onShopSubmit = (data: any) => {
    updateShopMutation.mutate(data);
  };

  // update password
  const onPasswordSubmit = (data: any) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("New passwords don't match");
      return;
    }
    updatePasswordMutation.mutate({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    });
  };

  const tabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "shop", name: "Shop Settings", icon: Store },
    { id: "password", name: "Password", icon: Lock },
    { id: "notification", name: "Notifications", icon: Bell },
    { id: "payment", name: "Payment", icon: CreditCard },
  ];

  if (isLoading) {
    return (
      <div className="w-full min-h-screen p-8 flex items-center justify-center">
        <div className="text-white">Loading Settings...</div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen p-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl text-white font-semibold mb-2">Settings</h2>
        <div className="flex items-center">
          <span className="text-[#80deea] cursor-pointer">Dashboard</span>
          <ChevronRight size={20} className="opacity-[.8]" />
          <span>Settings</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-1/4">
          <div className="bg-gray-900 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-4">Settings</h3>
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                      activeTab === tab.id
                        ? "bg-blue-600 text-white"
                        : "text-gray-300 hover:bg-gray-300"
                    }`}
                  >
                    <Icon size={18} />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4">
          {/* Seller info display tab */}
          {seller && (
            <div className="bg-gray-800 rounded-lg p-6 mb-6">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <User size={20} />
                Seller Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm">Name</p>
                  <p className="text-white font-medium">{seller.name}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Email</p>
                  <p className="text-white font-medium">{seller.email}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Phone Number</p>
                  <p className="text-white font-medium">
                    {seller.phone_number || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Country</p>
                  <p className="text-white font-medium">
                    {seller.country || "Not provided"}
                  </p>
                </div>
                {shop && (
                  <>
                    <div>
                      <p className="text-gray-400 text-sm">Shop Name</p>
                      <p className="text-white font-medium">{shop.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Shop Category</p>
                      <p className="text-white font-medium">{shop.category}</p>
                    </div>
                  </>
                )}
              </div>
              {shop?.bio && (
                <div>
                  <p className="text-gray-400 text-sm">Shop Bio</p>
                  <p className="text-white font-medium">{shop.bio}</p>
                </div>
              )}
            </div>
          )}
          {/* Profile Settings */}
          {activeTab === "profile" && (
            <div className="bg-gray-900 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <User size={20} />
                Profile Update Settings
              </h3>
              <form
                onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    {...profileForm.register("name", {
                      required: "Name is required",
                    })}
                    error={
                      profileForm.formState.errors.name?.message as
                        | string
                        | undefined
                    }
                  />
                  <Input
                    label="Email *"
                    {...profileForm.register("email", {
                      required: "Email is required",
                    })}
                    error={
                      profileForm.formState.errors.email?.message as
                        | string
                        | undefined
                    }
                  />
                  <Input
                    label="Phone Number"
                    {...profileForm.register("phone_number")}
                  />
                  <Input label="Country" {...profileForm.register("country")} />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition"
                  >
                    <Save size={18} />
                    {updateProfileMutation.isPending
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Shop Settings */}
          {activeTab === "shop" && (
            <div className="bg-gray-900 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Store size={20} />
                Shop Settings
              </h3>
              <form
                onSubmit={shopForm.handleSubmit(onShopSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Shop Name *"
                    {...shopForm.register("name", {
                      required: "Shop name is required",
                    })}
                    error={
                      shopForm.formState.errors.name?.message as
                        | string
                        | undefined
                    }
                  />
                  <Input
                    label="Category *"
                    {...shopForm.register("category", {
                      required: "Category is required",
                    })}
                    error={
                      shopForm.formState.errors.category?.message as
                        | string
                        | undefined
                    }
                  />
                </div>
                <Input
                  label="Shop Bio"
                  type="textarea"
                  rows={3}
                  {...shopForm.register("bio")}
                  placeholder="Tell customers about your shop..."
                />
                <Input
                  label="Address *"
                  {...shopForm.register("address", {
                    required: "Address is required",
                  })}
                  error={
                    shopForm.formState.errors.address?.message as
                      | string
                      | undefined
                  }
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Opening Hours"
                    {...shopForm.register("opening_hours")}
                    placeholder="ex. 9:00 AM - 6:00 PM"
                  />
                  <Input
                    label="Website"
                    {...shopForm.register("website")}
                    placeholder="ex. https://yourshop.com"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updateShopMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition"
                  >
                    <Save size={18} />
                    {updateShopMutation.isPending
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Password Settings */}
          {activeTab === "password" && (
            <div className="bg-gray-900 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Lock size={20} />
                Change Password
              </h3>
              <form
                onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
                className="space-y-4"
              >
                <div className="relative">
                  <label className="block font-semibold text-gray-300 mb-1">
                    Current Password *
                  </label>
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    {...passwordForm.register("currentPassword", {
                      required: "Current Password is required",
                    })}
                    className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-9 text-gray-400"
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {
                        passwordForm.formState.errors.currentPassword
                          .message as string | undefined
                      }
                    </p>
                  )}
                </div>

                <div className="relative">
                  <label className="block font-semibold text-gray-300 mb-1">
                    New Password *
                  </label>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    {...passwordForm.register("newPassword", {
                      required: "New password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                    className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-9 text-gray-400"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {
                        passwordForm.formState.errors.newPassword.message as
                          | string
                          | undefined
                      }
                    </p>
                  )}
                </div>

                <div className="relative">
                  <label className="block font-semibold text-gray-300 mb-1">
                    Confirm New Password *
                  </label>
                  <input
                    type={showConfirmPasword ? "text" : "password"}
                    {...passwordForm.register("confirmPassword", {
                      required: "Please confirm your password",
                    })}
                    className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPasword)}
                    className="absolute right-3 top-9 text-gray-400"
                  >
                    {showConfirmPasword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {
                        passwordForm.formState.errors.confirmPassword
                          .message as string | undefined
                      }
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updatePasswordMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition"
                  >
                    <Save size={18} />
                    {updatePasswordMutation.isPending
                      ? "Updating..."
                      : "Update Password"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === "notifications" && (
            <div className="bg-gray-900 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Bell size={20} />
                Notification Preferences
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-white">
                      Order Notifications
                    </h4>
                    <p className="text-gray-400 text-sm">
                      Get notified when you receive new orders
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-white">
                      Product Reviews
                    </h4>
                    <p className="text-gray-400 text-sm">
                      Get notified when customers review your products
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-white">
                      Promotional Emails
                    </h4>
                    <p className="text-gray-400 text-sm">
                      Receive updates about new features and promotion
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-white">
                      SMS Notifications
                    </h4>
                    <p className="text-gray-400 text-sm">
                      Receive important updates via SMS
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Payment settings */}
          {activeTab === "payment" && (
            <div>
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <CreditCard size={20} />
                Payment Settings
              </h3>
              <div className="space-y-6">
                {/* Stripe connect Status */}
                <div className="p-4 border border-gray-700 rounded-lg">
                  <h4 className="font-semibold text-white mb-2">
                    Stripe Connect
                  </h4>
                  <p className="text-gray-400 text-sm mb-4">
                    Connect your stripe account to receive payments from
                    customers
                  </p>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Connect Stripe account
                  </button>
                </div>

                {/* Payout Settings */}
                <div className="p-4 border border-gray-700 rounded-lg">
                  <h4 className="font-semibold text-white mb-2">
                    Payout Settings
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-gray-300 text-sm mb-1">
                        Payout Frequency
                      </label>
                      <select className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white">
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-1">
                        Minimum Payout Amount
                      </label>
                      <input
                        type="number"
                        className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white"
                        placeholder="50.00"
                      />
                    </div>
                  </div>
                </div>

                {/* Tax Settings */}
                <div className="p-4 border border-gray-700 rounded-lg">
                  <h4 className="font-semibold text-white mb-2">
                    Tax Settings
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Tax Calculation</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          defaultChecked
                        />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-1">
                        Tax rate %
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white"
                        placeholder="8.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition">
                    <Save size={20} />
                    Save Payment Settings
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
