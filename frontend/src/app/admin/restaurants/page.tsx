
"use client";

import { useMemo, useState } from "react";

type RestaurantStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

type Restaurant = {
  id: string;
  name: string;
  ownerName: string;
  location: string;
  status: RestaurantStatus;
};

type FilterType = "All" | RestaurantStatus;

const initialRestaurants: Restaurant[] = [
  {
    id: "1",
    name: "Saffron Ember Kitchen",
    ownerName: "Vikram Rao",
    location: "Mission District",
    status: "approved",
  },
  {
    id: "2",
    name: "Napoli Woodfire",
    ownerName: "Marco Rossi",
    location: "North Beach",
    status: "approved",
  },
  {
    id: "3",
    name: "Bangkok Wok",
    ownerName: "Arjun Mehta",
    location: "Nob Hill",
    status: "pending",
  },
  {
    id: "4",
    name: "Velvet Crumb",
    ownerName: "Claire Dubois",
    location: "Marina",
    status: "pending",
  },
  {
    id: "5",
    name: "Umami Bowl",
    ownerName: "Kenji Sato",
    location: "SoMa",
    status: "approved",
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

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState(initialRestaurants);
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<Restaurant | null>(null);

  // Filter counts
  const counts = {
    All: restaurants.length,
    pending: restaurants.filter((r) => r.status === "pending").length,
    approved: restaurants.filter((r) => r.status === "approved").length,
    rejected: restaurants.filter((r) => r.status === "rejected").length,
    suspended: restaurants.filter((r) => r.status === "suspended").length,
  };

  const filters: { label: string; value: FilterType }[] = [
    { label: "All", value: "All" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Suspended", value: "suspended" },
  ];

  // Search and filter
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const matchesFilter =
        filter === "All" || restaurant.status === filter;

      const matchesSearch =
        restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
        restaurant.ownerName.toLowerCase().includes(search.toLowerCase()) ||
        restaurant.location.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [restaurants, filter, search]);

  // Update restaurant status
  const updateStatus = (id: string, status: RestaurantStatus) => {
    setRestaurants((previous) =>
      previous.map((restaurant) =>
        restaurant.id === id
          ? { ...restaurant, status }
          : restaurant
      )
    );

    setSelectedRestaurant((previous) =>
      previous?.id === id
        ? { ...previous, status }
        : previous
    );
  };

  return (
    <div className="min-h-screen bg-[#fafafa] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Restaurants Management
          </h1>

          <p className="text-sm text-gray-500">
            Review restaurant listings, inspect restaurant details,
            and manage restaurant approval status.
          </p>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

          {/* Filter Buttons */}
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

          {/* Search */}
          <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 lg:w-[270px]">
            <span className="text-lg text-gray-500">⌕</span>

            <input
              type="text"
              placeholder="Search restaurant, owner, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Restaurants Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead>
                <tr className="border-b border-gray-200 bg-[#fafafa]">
                  {[
                    "Restaurant Name",
                    "Owner / Manager",
                    "Location",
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
                {filteredRestaurants.length > 0 ? (
                  filteredRestaurants.map((restaurant) => (
                    <tr
                      key={restaurant.id}
                      className="border-b border-gray-200 last:border-0 hover:bg-gray-50"
                    >
                      {/* Restaurant Name */}
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-800">
                            {restaurant.name.charAt(0)}
                          </div>

                          <span className="text-xs font-semibold text-gray-900">
                            {restaurant.name}
                          </span>
                        </div>
                      </td>

                      {/* Owner */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {restaurant.ownerName}
                      </td>

                      {/* Location */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {restaurant.location}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[restaurant.status]}`}
                        >
                          {formatStatus(restaurant.status)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center justify-end gap-3 text-xs font-semibold">
                          <button
                            onClick={() =>
                              setSelectedRestaurant(restaurant)
                            }
                            className="text-amber-800 hover:underline"
                          >
                            View
                          </button>

                          <select
                            aria-label={`Change status for ${restaurant.name}`}
                            value={restaurant.status}
                            onChange={(e) =>
                              updateStatus(
                                restaurant.id,
                                e.target.value as RestaurantStatus
                              )
                            }
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-400"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approve</option>
                            <option value="rejected">Reject</option>
                            <option value="suspended">Suspend</option>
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
                      No restaurants found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Restaurant Details Modal */}
        {selectedRestaurant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  Restaurant Details
                </h2>

                <button
                  onClick={() => setSelectedRestaurant(null)}
                  className="text-xl text-gray-500 hover:text-black"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">
                    Restaurant Name
                  </p>
                  <p className="font-semibold text-gray-900">
                    {selectedRestaurant.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Owner / Manager
                  </p>
                  <p className="font-semibold text-gray-900">
                    {selectedRestaurant.ownerName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="font-semibold text-gray-900">
                    {selectedRestaurant.location}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[selectedRestaurant.status]}`}
                  >
                    {formatStatus(selectedRestaurant.status)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedRestaurant(null)}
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
