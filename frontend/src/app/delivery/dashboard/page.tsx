"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import {
  getDeliveryDashboard,
  type DeliveryDashboard,
} from "@/services/delivery.service";

export default function DeliveryPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DeliveryDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    const loadDashboard = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        const data = await getDeliveryDashboard(token);
        if (isCurrent) {
          setDashboard(data);
        }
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

        if (isCurrent) {
          setError(
            isAxiosError<{ message?: string }>(requestError)
              ? requestError.response?.data?.message ||
                  "Could not load the delivery dashboard."
              : "Could not load the delivery dashboard."
          );
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      isCurrent = false;
    };
  }, [router]);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Delivery Dashboard</h1>
        <p className="text-xs text-gray-500">
          Your completed deliveries and availability
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-600">
            Completed Deliveries
          </p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {loading ? "…" : dashboard?.completedDeliveries ?? "—"}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-600">Availability</p>
          <h2
            className={`mt-1 text-2xl font-bold capitalize ${
              dashboard?.availabilityStatus === "online"
                ? "text-green-700"
                : dashboard?.availabilityStatus === "busy"
                  ? "text-amber-700"
                  : "text-gray-700"
            }`}
          >
            {loading ? "…" : dashboard?.availabilityStatus ?? "—"}
          </h2>
        </div>
      </div>

      <div className="mb-3 mt-6">
        <h2 className="text-lg font-bold text-gray-900">
          Recent Completed Trips
        </h2>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {error && (
          <p role="alert" className="p-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                  Order ID
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                  Restaurant
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-4 py-5 text-sm text-gray-500">
                    Loading recent trips…
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={3} className="px-4 py-5 text-sm text-gray-500">
                    Recent trips are unavailable.
                  </td>
                </tr>
              ) : dashboard?.recentTrips.length ? (
                dashboard.recentTrips.map((trip) => (
                  <tr
                    key={trip.orderId}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-800">
                      {trip.orderId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-700">
                      {trip.restaurant}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-full bg-green-100 px-2 py-1 text-[10px] font-semibold capitalize text-green-700">
                        {trip.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-4 py-5 text-sm text-gray-500">
                    No completed deliveries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
