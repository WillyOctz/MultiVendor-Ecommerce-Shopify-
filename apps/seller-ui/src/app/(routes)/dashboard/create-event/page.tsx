"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, ChevronRight, Plus, Tag, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Input from "../../../../../../../packages/components/inputs";
import Image from "next/image";

interface Product {
  id: string;
  title: string;
  sale_price: number;
  regular_price: number;
  images: any[];
}

const CreateEvent = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [eventPrices, setEventPrices] = useState<Record<string, number>>({});
  const [bannerImage, setBannerImage] = useState<string>("");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm();

  // Fetch seller's products
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["seller-products"],
    queryFn: async () => {
      const res = await axiosInstance.get("/product/api/get-shop-products");
      return res.data.products || [];
    },
  });

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (data: any) => {
      const eventData = {
        ...data,
        productIds: selectedProducts.map((p) => p.id),
        eventPrices,
        featured: data.featured || false,
      };
      return await axiosInstance.post("/product/api/create-events", eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-events"] });
      toast.success("Event created successfully!");
      router.push("/dashboard/events");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create event");
    },
  });

  const onSubmit = (data: any) => {
    if (selectedProducts.length === 0) {
      toast.error("Please select at least one product for the event");
      return;
    }
    createEventMutation.mutate(data);
  };

  const handleProductSelect = (product: Product) => {
    if (!selectedProducts.find((p) => p.id === product.id)) {
      setSelectedProducts((prev) => [...prev, product]);
      // Set the event price as a sale price
      setEventPrices((prev) => ({
        ...prev,
        [product.id]: product.sale_price,
      }));
    }
  };

  const handleProductRemove = (productId: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id != productId));
    setEventPrices((prev) => {
      const newPrices = { ...prev };
      delete newPrices[productId];
      return newPrices;
    });
  };

  const handleEventPriceChange = (productId: string, price: number) => {
    setEventPrices((prev) => ({
      ...prev,
      [productId]: price,
    }));
  };

  const handleBannerUpload = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result;
        const response = await axiosInstance.post(
          "/product/api/upload-product-image",
          {
            fileImageName: base64,
          }
        );
        setBannerImage(response.data.file_url);
        setValue("banner", response.data.file_url);
      };
    } catch (error) {
      toast.error("Failed to upload banner image");
    }
  };

  return (
    <div className="w-full mx-auto p-8 text-white">
      {/* Header */}
      <h2 className="text-3xl py-2 font-semibold">Create Event</h2>
      <div className="flex items-center mb-6">
        <span className="text-[#80deea] cursor-pointer">Dashboard</span>
        <ChevronRight size={20} className="opacity-[.8]" />
        <span>Create Event</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Event Info */}
        <div className="bg-gray-900 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Calendar size={20} />
            Event Information
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                label="Event Title *"
                placeholder="Summer Sale 2024"
                {...register("title", { required: "Event title is required" })}
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.title.message as string}
                </p>
              )}
            </div>

            <div>
              <Input
                label="Banner Image URL"
                placeholder="https://example.com/banner.jpg"
                {...register("banner")}
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Start Date *
              </label>
              <Input
                type="datetime-local"
                {...register("startDate", {
                  required: "Start date is required",
                })}
                className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white"
              />
              {errors.startDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.startDate.message as string}
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                End Date *
              </label>
              <Input
                type="datetime-local"
                {...register("endDate", { required: "End date is required" })}
                className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white"
              />
              {errors.endDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.endDate.message as string}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <Input
              type="textarea"
              rows={4}
              label="Event Description"
              placeholder="Describe your event..."
              {...register("description", {
                required: "Description is required",
              })}
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">
                {errors.description.message as string}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Discount Type
              </label>
              <select
                {...register("discountType")}
                className="w-full border border-gray-700 bg-transparent px-3 py-2 rounded-lg text-white"
              >
                <option value="">No Discount</option>
                <option value="percentage">Percentage(%)</option>
                <option value="fixed">Fixed Amount($)</option>
              </select>
            </div>

            <div>
              <Input
                label="Discount Value"
                type="number"
                placeholder="10"
                {...register("discountValue")}
              />
            </div>

            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                {...register("featured")}
                className="mr-2"
                id="featured"
              />
              <label htmlFor="featured" className="font-semibold text-gray-300">
                Featured Event
              </label>
            </div>
          </div>
        </div>

        {/* Product Selection */}
        <div className="bg-gray-900 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Tag size={20} />
            Select Products for Event
          </h3>

          {/* Available Products */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3">Available Products</h4>
            {productsLoading ? (
              <p className="text-gray-400">Loading products...</p>
            ) : (
              <div>
                {products.map((product: Product) => (
                  <div
                    key={product.id}
                    className={`border rounded-lg p-3 cursor-pointer transition ${
                      selectedProducts.find((p) => p.id === product.id)
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-gray-700 hover:border-gray-500"
                    }`}
                    onClick={() => handleProductSelect(product)}
                  >
                    <div className="flex items-center gap-3">
                      <Image
                        src={product.images[0]?.url || "/placeholder.png"}
                        alt={product.title}
                        width={40}
                        height={40}
                        className="rounded object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{product.title}</p>
                        <p className="text-gray-400 text-xs">
                          ${product.sale_price} (Reg: ${product.regular_price})
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected products with Event Pricing */}
          {selectedProducts.length > 0 && (
            <div>
              <h4 className="font-semibold mb-3">
                Selected Products ({selectedProducts.length})
              </h4>
              <div className="space-y-3">
                {selectedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="border border-gray-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Image
                          src={product.images[0]?.url || "/placeholder.png"}
                          alt={product.title}
                          width={50}
                          height={50}
                          className="rounded object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{product.title}</p>
                          <p className="text-gray-400 text-sm">
                            Regular: ${product.regular_price} | Current: $
                            {product.sale_price}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div>
                          <label className="text-sm text-gray-300">
                            Event Price ($)
                          </label>
                          <Input
                            type="number"
                            value={
                              eventPrices[product.id] || product.sale_price
                            }
                            onChange={(e: any) =>
                              handleEventPriceChange(
                                product.id,
                                parseFloat(e.target.value)
                              )
                            }
                            className="w-20 border border-gray-600 bg-transparent px-2 py-1 rounded text-white"
                            min="0"
                            step="0.01"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleProductRemove(product.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-gray-600 text-white rounded-lg hover:bg-gray-800 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createEventMutation.isPending}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <Plus size={20} />
            {createEventMutation.isPending ? "Creating..." : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEvent;
