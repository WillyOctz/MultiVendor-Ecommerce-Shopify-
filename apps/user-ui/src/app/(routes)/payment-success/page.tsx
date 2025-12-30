"use client";

import { useStore } from "@/store";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { CheckCircle, Clock, Truck } from "lucide-react";

const PaymentSuccessPage = () => {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");
  const router = useRouter();

  // clear cart and trigger confetti
  useEffect(() => {
    useStore.setState({ cart: [] });

    // confetti burst
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 },
    });
  }, []);

  const handleDownloadReceipt = () => {
    alert("Receipt download functionality will be implemented here");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-green-50 rounded-full p-3">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">
            Payment Successfull!
          </h1>
          <p className="text-lg text-gray-600">
            Thank you for your purchases. Your order has been confirmed
          </p>
        </div>

        {/* Order details card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Order Confirmation
          </h2>

          <div className="space-y-3">
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Order Status</span>
              <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                <CheckCircle className="w-4 h-4" />
                Confirmed
              </span>
            </div>

            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Estimated Delivery</span>
              <span className="inline-flex items-center gap-1 text-gray-700">
                <Clock className="w-4 h-4" />
                3-5 business days
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-t border-gray-100 pt-4">
              <span className="text-gray-600">Payment Session ID</span>
              <span className="font-mono text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded">
                {sessionId}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons and etc.. */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
            onClick={() => router.push(`/profile?active=My+Orders`)}
          >
            <Truck className="w-5 h-5" />
            Track Your Order
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
