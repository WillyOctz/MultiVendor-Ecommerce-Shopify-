"use client";

import axiosInstance from "@/utils/axiosInstance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  BarChart,
  Calendar,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import Input from "../../../../../../../packages/components/inputs";
import DeleteConfirmationModal from "@/shared/components/modals/delete.cofirmation.modal";

interface Event {
  id: string;
  title: string;
  description: string;
  banner: string;
  startDate: string;
  endDate: string;
  featured: boolean;
  discountType: string;
  discountValue: number;
  status: "active" | "upcoming" | "ended";
  productCount: number;
  eventProducts: any[];
  createdAt: string;
}

const fetchEvents = async (): Promise<Event[]> => {
  const res = await axiosInstance.get("/product/api/seller-events");
  return res?.data?.events || [];
};

const deleteEvent = async (eventId: string) => {
  await axiosInstance.delete(`/product/api/delete/${eventId}`);
};

const EventList = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["seller-events"],
    queryFn: fetchEvents,
    staleTime: 1000 * 60 * 2,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-events"] });
      setShowDeleteModal(false);
    },
  });

  const getEventStatus = (startDate: string, endDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return "upcoming";
    if (now > end) return "ended";
    return "active";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-400";
      case "upcoming":
        return "text-blue-400";
      case "ended":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getProductCount = (event: Event) => {
    return event.eventProducts?.length || 0;
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "banner",
        header: "Banner",
        cell: ({ row }: any) => {
          return (
            <div className="w-12 h-12 rounded-md overflow-hidden bg-gray-700 flex items-center justify-center">
              {row.original.banner ? (
                <Image
                  src={row.original.banner}
                  alt={row.original.title}
                  width={48}
                  height={48}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Calendar size={20} className="text-gray-400" />
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }: any) => {
          const truncatedTitle =
            row.original.title.length > 30
              ? `${row.original.title.substring(0, 30)}...`
              : row.original.title;

          return (
            <div>
              <p className="font-medium text-white" title={row.original.title}>
                {truncatedTitle}
              </p>
              {row.original.featured && (
                <span className="text-xs bg-yellow-500 text-black px-2 py-1 rounded-full">
                  Featured
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "dates",
        header: "Dates",
        cell: ({ row }: any) => {
          <div className="text-sm">
            <div>{formatDate(row.original.startDate)}</div>
            <div className="text-gray-400">to</div>
            <div>{formatDate(row.original.endDate)}</div>
          </div>;
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }: any) => {
          const status = getEventStatus(
            row.original.startDate,
            row.original.endDate
          );
          return (
            <span className={`font-medium ${getStatusColor(status)}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          );
        },
      },
      {
        accessorKey: "products",
        header: "Products",
        cell: ({ row }: any) => {
          <span className="text-white">{getProductCount(row.original)}</span>;
        },
      },
      {
        accessorKey: "discount",
        header: "Discount",
        cell: ({ row }: any) => {
          if (!row.original.discountType) return "-";
          return (
            <span className="text-white">
              {row.original.discountValue}
              {row.original.discountType === "percentage" ? "%" : "$"}
            </span>
          );
        },
      },
      {
        header: "Actions",
        cell: ({ row }: any) => (
          <div className="flex gap-3">
            <Link
              href={`/events/${row.original.id}`}
              className="text-blue-400 hover:text-blue-300 transition"
            >
              <Eye size={18} />
            </Link>

            <Link
              href={`/dashboard/events/edit/${row.original.id}`}
              className="text-yellow-400 hover:text-yellow-300 transition"
            >
              <Pencil size={18} />
            </Link>

            <button className="text-green-400 hover:text-green-300 transition">
              <BarChart size={18} />
            </button>

            <button
              className="text-red-400 hover:text-red-300 transition"
              onClick={() => openDeleteModal(row.original)}
            >
              <Trash size={18} />
            </button>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: events,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: "includesString",
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
  });

  const openDeleteModal = (event: Event) => {
    setSelectedEvent(event);
    setShowDeleteModal(true);
  };

  return (
    <div className="w-full min-h-screen p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-1">
        <h2 className="text-2xl text-white font-semibold">All Events</h2>
        <Link
          href="/dashboard/events/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-1"
        >
          <Plus size={18} /> Create Event
        </Link>
      </div>

      {/* BreadCrumbs */}
      <div className="flex items-center mb-4">
        <Link href={"/dashboard"} className="text-blue-400 cursor-pointer">
          Dashboard
        </Link>
        <ChevronRight size={20} className="text-gray-200" />
        <span className="text-white">All Events</span>
      </div>

      {/* Search Bar */}
      <div className="mb-4 flex items-center bg-gray-900 p-2 rounded-md flex-1">
        <Search size={18} className="text-gray-400 mr-2" />
        <Input
          type="text"
          placeholder="Search events..."
          className="w-full bg-transparent text-white outline-none"
          value={globalFilter}
          onChange={(e: any) => setGlobalFilter(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-gray-900 rounded-lg p-4">
        {isLoading ? (
          <p className="text-center text-white">Loading Events...</p>
        ) : events.length === 0 ? (
          <div className="text-center py-8">
            <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-white text-lg mb-2">No Events Found</p>
            <p className="text-gray-400 mb-4">
              Create your first event to get started
            </p>
            <Link
              href="/dashboard/events/create"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg inline-flex items-center gap-2"
            >
              <Plus size={18} /> Create Event
            </Link>
          </div>
        ) : (
          <table className="w-full text-white">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-gray-800">
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="p-3 text-left">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-gray-800 hover:bg-gray-900 transition"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td className="p-3" key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {showDeleteModal && (
          <DeleteConfirmationModal
            product={selectedEvent}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={() => deleteMutation.mutate(selectedEvent?.id!)}
            onRestore={() => {}} // for restore functionaility
            title="Delete Event"
            message={`Are you sure you want to delete "${selectedEvent?.title}"? This action cannot be undone.`}
          />
        )}
      </div>
    </div>
  );
};

export default EventList;
