"use client";

import { useCallback, useMemo, useState } from "react";
import {
  getAllRestaurants,
  updateRestaurantStatus,
  type AdminRestaurant,
} from "@/features/admin/services/admin.services";
import { notifyDataChange, usePolling } from "@/hooks/usePolling";

type RestaurantStatus = AdminRestaurant["status"];
type FilterType = "All" | RestaurantStatus;

const filters: { label: string; value: FilterType }[] = [
  { label: "All", value: "All" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Suspended", value: "suspended" },
];

const statusStyles: Record<RestaurantStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-gray-100 text-gray-700",
};

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<AdminRestaurant[]>([]);
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<AdminRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadRestaurants = useCallback(async () => {
    setError("");
    try {
      setRestaurants(await getAllRestaurants());
    } catch {
      setError("Could not load restaurant registrations.");
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(loadRestaurants, 10000);

  const counts = {
    All: restaurants.length,
    pending: restaurants.filter((restaurant) => restaurant.status === "pending").length,
    approved: restaurants.filter((restaurant) => restaurant.status === "approved").length,
    rejected: restaurants.filter((restaurant) => restaurant.status === "rejected").length,
    suspended: restaurants.filter((restaurant) => restaurant.status === "suspended").length,
  };

  const visibleRestaurants = useMemo(() => {
    const query = search.trim().toLowerCase();
    return restaurants.filter((restaurant) => {
      const matchesStatus = filter === "All" || restaurant.status === filter;
      const matchesQuery =
        !query ||
        `${restaurant.name} ${restaurant.ownerName} ${restaurant.address}`
          .toLowerCase()
          .includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [restaurants, filter, search]);

  const changeStatus = async (
    restaurant: AdminRestaurant,
    status: RestaurantStatus
  ) => {
    setSavingId(restaurant.id);
    setError("");
    try {
      await updateRestaurantStatus(restaurant.id, status);
      setRestaurants((current) =>
        current.map((item) =>
          item.id === restaurant.id ? { ...item, status } : item
        )
      );
      setSelectedRestaurant((current) =>
        current?.id === restaurant.id ? { ...current, status } : current
      );
      notifyDataChange();
    } catch {
      setError(`Could not update ${restaurant.name}. Please try again.`);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
            Restaurant directory
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Restaurants Management
          </h1>
          <p className="mt-1 text-sm text-white/75">
            Review restaurant manager registrations and approve or reject them.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button type="button" onClick={() => void loadRestaurants()} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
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
          <input
            type="search"
            placeholder="Search restaurant, manager, or address..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-full border border-gray-200 bg-white px-4 py-2.5 text-xs outline-none focus:border-orange-400 lg:w-[300px]"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-[#fafafa]">
                  {["Restaurant Name", "Owner / Manager", "Address", "Status", "Actions"].map((heading) => (
                    <th key={heading} className={`px-4 py-4 text-xs font-semibold text-gray-600 ${heading === "Actions" ? "text-right" : ""}`}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">Loading registrations...</td></tr>
                ) : visibleRestaurants.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">No restaurant registrations found.</td></tr>
                ) : visibleRestaurants.map((restaurant) => (
                  <tr key={restaurant.id} className="border-b border-gray-200 last:border-0 hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex items-center gap-3">
                        {restaurant.logo_url ? (
                          <img src={restaurant.logo_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-800">
                            {restaurant.name.charAt(0)}
                          </div>
                        )}
                        <span className="text-xs font-semibold text-gray-900">{restaurant.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                      <span className="block font-medium text-gray-800">{restaurant.ownerName}</span>
                      {restaurant.ownerEmail}
                    </td>
                    <td className="max-w-[240px] truncate px-4 py-4 text-xs text-gray-600">{restaurant.address}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusStyles[restaurant.status]}`}>
                        {restaurant.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex items-center justify-end gap-3 text-xs font-semibold">
                        <button type="button" onClick={() => setSelectedRestaurant(restaurant)} className="text-amber-800 hover:underline">
                          View
                        </button>
                        <select
                          aria-label={`Set status for ${restaurant.name}`}
                          value={restaurant.status}
                          disabled={savingId === restaurant.id}
                          onChange={(event) => void changeStatus(restaurant, event.target.value as RestaurantStatus)}
                          className="cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-400 disabled:opacity-50"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approve</option>
                          <option value="rejected">Reject</option>
                          <option value="suspended">Suspend</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selectedRestaurant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedRestaurant(null)}>
            <section role="dialog" aria-modal="true" aria-labelledby="restaurant-details-title" className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl" onClick={(event) => event.stopPropagation()}>
              {selectedRestaurant.cover_image_url && (
                <img src={selectedRestaurant.cover_image_url} alt={`${selectedRestaurant.name} cover`} className="h-40 w-full object-cover" />
              )}
              <div className="p-6">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {selectedRestaurant.logo_url && (
                      <img src={selectedRestaurant.logo_url} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    )}
                    <h2 id="restaurant-details-title" className="text-lg font-bold text-gray-900">
                      {selectedRestaurant.name}
                    </h2>
                  </div>
                  <button type="button" onClick={() => setSelectedRestaurant(null)} aria-label="Close details" className="text-xl text-gray-500 hover:text-black">
                    ×
                  </button>
                </div>
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-gray-500">Owner / Manager</dt>
                    <dd className="font-semibold text-gray-900">{selectedRestaurant.ownerName} · {selectedRestaurant.ownerEmail}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Address</dt>
                    <dd className="font-semibold text-gray-900">{selectedRestaurant.address}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Review status</dt>
                    <dd className="mt-1 capitalize">{selectedRestaurant.status}</dd>
                  </div>
                </dl>
                <div className="mt-6 flex gap-3">
                  <button type="button" onClick={() => void changeStatus(selectedRestaurant, "approved")} disabled={savingId === selectedRestaurant.id || selectedRestaurant.status === "approved"} className="flex-1 rounded-lg bg-green-700 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50">
                    Approve
                  </button>
                  <button type="button" onClick={() => void changeStatus(selectedRestaurant, "rejected")} disabled={savingId === selectedRestaurant.id || selectedRestaurant.status === "rejected"} className="flex-1 rounded-lg border border-red-200 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                    Reject
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
