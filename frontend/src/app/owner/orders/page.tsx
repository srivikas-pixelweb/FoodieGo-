"use client";

import { useCallback, useRef, useState } from "react";
import {
  getManagerOrders,
  updateManagerOrderStatus,
  type ManagerOrder,
  type RestaurantReviewStatus,
} from "@/features/restaurant/services/manager.service";
import ManagerAppShell from "@/features/restaurant/components/ManagerAppShell";
import { usePolling } from "@/hooks/usePolling";

const statusLabel: Record<string, string> = {
  placed: "New Order",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  out_for_delivery: "Out for Delivery",
  delivered: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const statusClass = (status: string) => {
  if (status === "placed") return "bg-orange-100 text-orange-800";
  if (status === "preparing" || status === "accepted") return "bg-amber-100 text-amber-800";
  if (status === "ready") return "bg-blue-100 text-blue-800";
  if (status === "delivered") return "bg-green-100 text-green-800";
  return "bg-gray-100 text-gray-700";
};

const nextStatus: Record<string, { value: string; label: string }> = {
  accepted: { value: "preparing", label: "Start Preparing" },
  preparing: { value: "ready", label: "Ready for Pickup" },
};

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [restaurantStatus, setRestaurantStatus] =
    useState<RestaurantReviewStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const changeCountRef = useRef(0);

  const loadOrders = useCallback(async () => {
    const changeCount = changeCountRef.current;
    try {
      const data = await getManagerOrders();
      // Skip results requested before a status change; they may be outdated.
      if (changeCount === changeCountRef.current) setOrders(data.orders);
      setRestaurantStatus(data.restaurantStatus);
      setLoadError("");
    } catch {
      setLoadError("Could not load the latest orders. Retrying automatically.");
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(loadOrders, 5000);

  const changeStatus = async (orderId: string, status: string) => {
    changeCountRef.current += 1;
    setSavingOrderId(orderId);
    setError("");
    try {
      const updated = await updateManagerOrderStatus(orderId, status);
      changeCountRef.current += 1;
      setOrders((current) =>
        current.map((order) =>
          order.id === updated.id ? { ...order, status: updated.status } : order
        )
      );
    } catch {
      setError("Could not update this order. Refresh and try again.");
    } finally {
      setSavingOrderId(null);
    }
  };

  const canAcceptOrders = restaurantStatus === "approved";

  return (
    <ManagerAppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-white/75">
          Accept or reject incoming orders and update kitchen progress.
        </p>
      </div>

      {(error || loadError) && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error || loadError}
        </p>
      )}

      {restaurantStatus !== null && !canAcceptOrders && (
        <p role="status" className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Your restaurant is not approved to take new orders right now. Please
          finish the orders you have already accepted, and reject any new ones.
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200 text-xs font-semibold text-gray-600">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length ? (
                orders.map((order) => {
                  const next = nextStatus[order.status];
                  const saving = savingOrderId === order.id;
                  return (
                    <tr key={order.id} className="border-b border-gray-100 last:border-0">
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-700">
                        {order.customer_name}
                      </td>
                      <td className="max-w-[280px] truncate px-4 py-4 text-xs text-gray-600">
                        {order.items || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold">
                        ₹{Number(order.total_amount).toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(order.status)}`}>
                          {statusLabel[order.status] ?? order.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right">
                        {order.status === "placed" ? (
                          <div className="flex justify-end gap-2">
                            {canAcceptOrders && (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void changeStatus(order.id, "accepted")}
                                className="rounded-lg bg-orange-800 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-900 disabled:opacity-50"
                              >
                                {saving ? "Updating..." : "Accept"}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void changeStatus(order.id, "rejected")}
                              className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-200 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : next ? (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void changeStatus(order.id, next.value)}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                          >
                            {saving ? "Updating..." : next.label}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-500">
                    No orders yet. New customer orders will appear here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </ManagerAppShell>
  );
}
