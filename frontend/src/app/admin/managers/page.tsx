
"use client";

import { useMemo, useState } from "react";

type RestaurantStatus = "pending" | "approved" | "rejected" | "suspended";

type RestaurantManager = {
  id: string;
  name: string;
  email: string;
  restaurantName: string;
  restaurantStatus: RestaurantStatus;
};

type FilterType = "All" | RestaurantStatus;

const initialManagers: RestaurantManager[] = [
  {
    id: "1",
    name: "Arjun Mehta",
    email: "arjun@bangkokwok.com",
    restaurantName: "Bangkok Wok",
    restaurantStatus: "pending",
  },
  {
    id: "2",
    name: "Claire Dubois",
    email: "claire@velvetcrumb.com",
    restaurantName: "Velvet Crumb",
    restaurantStatus: "pending",
  },
  {
    id: "3",
    name: "Vikram Rao",
    email: "vikram@saffronember.com",
    restaurantName: "Saffron Ember Kitchen",
    restaurantStatus: "approved",
  },
  {
    id: "4",
    name: "Marco Rossi",
    email: "marco@napoliwoodfire.com",
    restaurantName: "Napoli Woodfire",
    restaurantStatus: "approved",
  },
  {
    id: "5",
    name: "Derek Vance",
    email: "derek@quickbites.io",
    restaurantName: "QuickBites Express",
    restaurantStatus: "rejected",
  },
];

const statusStyles: Record<RestaurantStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-gray-100 text-gray-700",
};

const formatStatus = (status: RestaurantStatus) =>
  status.charAt(0).toUpperCase() + status.slice(1);

export default function RestaurantManagersPage() {
  const [managers, setManagers] = useState(initialManagers);
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [selectedManager, setSelectedManager] =
    useState<RestaurantManager | null>(null);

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
        filter === "All" || manager.restaurantStatus === filter;

      const matchesSearch =
        manager.name.toLowerCase().includes(search.toLowerCase()) ||
        manager.email.toLowerCase().includes(search.toLowerCase()) ||
        manager.restaurantName.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [managers, filter, search]);

  const updateRestaurantStatus = (
    id: string,
    status: RestaurantStatus
  ) => {
    setManagers((previous) =>
      previous.map((manager) =>
        manager.id === id
          ? { ...manager, restaurantStatus: status }
          : manager
      )
    );
  };

  const counts = {
    All: managers.length,
    pending: managers.filter(
      (manager) => manager.restaurantStatus === "pending"
    ).length,
    approved: managers.filter(
      (manager) => manager.restaurantStatus === "approved"
    ).length,
    rejected: managers.filter(
      (manager) => manager.restaurantStatus === "rejected"
    ).length,
    suspended: managers.filter(
      (manager) => manager.restaurantStatus === "suspended"
    ).length,
  };

  return (
    <div className="min-h-screen bg-[#fafafa] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Restaurant Managers
          </h1>
          <p className="text-sm text-gray-500">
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
                {filteredManagers.length > 0 ? (
                  filteredManagers.map((manager) => (
                    <tr
                      key={manager.id}
                      className="border-b border-gray-200 last:border-0 hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-gray-900">
                        {manager.name}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {manager.email}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-800">
                        {manager.restaurantName}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[manager.restaurantStatus]}`}
                        >
                          {formatStatus(manager.restaurantStatus)}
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
                            aria-label={`Change restaurant status for ${manager.restaurantName}`}
                            value={manager.restaurantStatus}
                            onChange={(e) =>
                              updateRestaurantStatus(
                                manager.id,
                                e.target.value as RestaurantStatus
                              )
                            }
                            className="max-w-[115px] cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-400"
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
                  <p className="text-xs text-gray-500">Restaurant</p>
                  <p className="font-semibold text-gray-900">
                    {selectedManager.restaurantName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Restaurant Status</p>
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[selectedManager.restaurantStatus]}`}
                  >
                    {formatStatus(selectedManager.restaurantStatus)}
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
