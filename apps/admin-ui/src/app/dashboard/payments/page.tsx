"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";

const fetchOrders = async () => {
  const res = await axiosInstance.get("/order/api/get-admin-orders");
  return res.data.orders;
};

const PaymentsTable = () => {
  const [globalFilter, setGlobalFilter] = useState("");

  /*const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: fetchOrders,
    staleTime: 1000 * 60 * 5,
  });

  const columns = useMemo(() => [
    {
      accessorKey: "id",
      header: "Order ID",
      cell: ({ row }: any) => (
        <span className="text-white text-sm truncate">
          #{row.original.id.slice(-6).toUpperCase()}
        </span>
      ),
    },
    {
      accessorKey: "shop.name",
      header: "Shop",
      cell: ({ row }: any) => (
        <span className="text-white">
          {row.original.shop?.name ?? "Unknown Shop"}
        </span>
      ),
    },
    {
      accessorKey: "user.name",
      header: "Buyer",
      cell: ({ row }: any) => (
        <span className="text-white">{row.original.user?.name ?? "Guest"}</span>
      ),
    },
    {
      
    }
  ], []);*/

  return <div>page</div>;
};

export default PaymentsTable;
