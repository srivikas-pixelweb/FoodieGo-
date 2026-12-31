
"use client";

import { useCallback, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import {
  getAllRestaurantManagers,
  updateAdminRestaurantStatus,
  type AdminRestaurantManager,
  type RestaurantStatus,
} from "@/features/admin/services/admin.services";
import { notifyDataChange, usePolling } from "@/hooks/usePolling";

type FilterType = "All" | RestaurantStatus;

const statusStyles: Record<RestaurantStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-gray-100 text-gray-700",
};

const formatStatus = (status: RestaurantStatus) =>
  status.charAt(0).toUpperCase() + status.slice(1);

export default function RestaurantManagersPage() {
  const router = useRouter();
  const [managers, setManagers] = useState<AdminRestaurantManager[]>([]);
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [selectedManager, setSelectedManager] =
    useState<AdminRestaurantManager | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingRestaurantId, setUpdatingRestaurantId] = useState<
    string | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  const loadManagers = useCallback(async () => {
      try {
        const result = await getAllRestaurantManagers();
        setManagers(result);
      } catch (requestError: unknown) {
        if (
          isAxiosError(requestError) &&
          requestError.response?.status === 401
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        setError(
            isAxiosError<{ message?: string }>(requestError)
              ? requestError.response?.data?.message ||
                  "Could not load restaurant managers."
              : requestError instanceof Error
                ? requestError.message
                : "Could not load restaurant managers."
        );
      } finally {
        setLoading(false);
      }
  }, [router]);

  usePolling(loadManagers, 10000);

  const filters: { label: string; value: FilterType }[] = [
    { label: "All", value: "All" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Suspended", value: "suspended" },
  ];

  const filteredManagers = useMemo(() => {
    return managers.filter((manager) => {
      const matchesFilter =
        filter === "All" || manager.restaurant.status === filter;

      const matchesSearch =
        manager.name.toLowerCase().includes(search.toLowerCase()) ||
        manager.email.toLowerCase().includes(search.toLowerCase()) ||
        manager.restaurant.name.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [managers, filter, search]);

  const updateRestaurantStatus = async (
    manager: AdminRestaurantManager,
    status: RestaurantStatus
  ) => {
    setUpdatingRestaurantId(manager.restaurant.id);
    setError(null);

    try {
      const updatedStatus = await updateAdminRestaurantStatus(
        manager.restaurant.id,
        status
      );
      setManagers((previous) =>
        previous.map((item) =>
          item.restaurant.id === manager.restaurant.id
            ? {
                ...item,
                restaurant: { ...item.restaurant, status: updatedStatus },
              }
            : item
        )
      );
      setSelectedManager((current) =>
        current?.restaurant.id === manager.restaurant.id
          ? {
              ...current,
              restaurant: {
                ...current.restaurant,
                status: updatedStatus,
              },
            }
          : current
      );
      notifyDataChange();
    } catch (requestError: unknown) {
      if (
        isAxiosError(requestError) &&
        requestError.response?.status === 401
      ) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      setError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ||
              "Could not update restaurant status."
          : requestError instanceof Error
            ? requestError.message
            : "Could not update restaurant status."
      );
    } finally {
      setUpdatingRestaurantId(null);
    }
  };

  const counts = {
    All: managers.length,
    pending: managers.filter(
      (manager) => manager.restaurant.status === "pending"
    ).length,
    approved: managers.filter(
      (manager) => manager.restaurant.status === "approved"
    ).length,
    rejected: managers.filter(
      (manager) => manager.restaurant.status === "rejected"
    ).length,
    suspended: managers.filter(
      (manager) => manager.restaurant.status === "suspended"
    ).length,
  };

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
            Manager directory
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Restaurant Managers
          </h1>
          <p className="mt-1 text-sm text-white/75">
            Manage restaurant managers and review their associated
            restaurant information.
          </p>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  filter === item.value
                    ? "border-orange-100 bg-orange-50 text-orange-800"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {item.label} ({counts[item.value]})
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 lg:w-[270px]">
            <span className="text-lg text-gray-500">⌕</span>
            <input
              type="text"
              placeholder="Search manager or restaurant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-[#fafafa]">
                  {[
                    "Manager Name",
                    "Email",
                    "Associated Restaurant",
                    "Restaurant Status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-4 py-4 text-xs font-semibold text-gray-600 ${
                        heading === "Actions" ? "text-right" : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      Loading restaurant managers…
                    </td>
                  </tr>
                ) : filteredManagers.length > 0 ? (
                  filteredManagers.map((manager) => (
                    <tr
                      key={`${manager.id}-${manager.restaurant.id}`}
                      className="border-b border-gray-200 last:border-0 hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-gray-900">
                        {manager.name}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {manager.email}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-800">
                        {manager.restaurant.name}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[manager.restaurant.status]}`}
                        >
                          {formatStatus(manager.restaurant.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center justify-end gap-3 text-xs font-semibold">
                          <button
                            onClick={() => setSelectedManager(manager)}
                            className="text-amber-800 hover:underline"
                          >
                            View
                          </button>

                          <select
                            aria-label={`Change restaurant status for ${manager.restaurant.name}`}
                            value={manager.restaurant.status}
                            disabled={
                              updatingRestaurantId === manager.restaurant.id
                            }
                            onChange={(e) =>
                              void updateRestaurantStatus(
                                manager,
                                e.target.value as RestaurantStatus
                              )
                            }
                            className="max-w-[115px] cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-400 disabled:cursor-wait disabled:opacity-60"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="suspended">Suspended</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      No restaurant managers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manager Details */}
        {selectedManager && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  Manager Details
                </h2>
                <button
                  onClick={() => setSelectedManager(null)}
                  className="text-xl text-gray-500 hover:text-black"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Manager Name</p>
                  <p className="font-semibold text-gray-900">
                    {selectedManager.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-semibold text-gray-900">
                    {selectedManager.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-semibold text-gray-900">
                    {selectedManager.phone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Restaurant</p>
                  <p className="font-semibold text-gray-900">
                    {selectedManager.restaurant.name}
                  </p>
                  <p className="text-gray-600">
                    {selectedManager.restaurant.address}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Restaurant Status</p>
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[selectedManager.restaurant.status]}`}
                  >
                    {formatStatus(selectedManager.restaurant.status)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedManager(null)}
                className="mt-6 w-full rounded-lg bg-gray-900 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
