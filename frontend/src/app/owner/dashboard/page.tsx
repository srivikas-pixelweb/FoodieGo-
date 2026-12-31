"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  ClipboardList,
  Star,
  Store,
} from "lucide-react";
import {
  getManagerDashboard,
  type ManagerDashboardData,
} from "@/features/restaurant/services/manager.service";
import ManagerAppShell from "@/features/restaurant/components/ManagerAppShell";
import { usePolling } from "@/hooks/usePolling";

const formatOrderStatus = (status: string) => {
  const labels: Record<string, string> = {
    placed: "New Order",
    accepted: "Accepted",
    preparing: "Preparing",
    ready: "Ready for Pickup",
    out_for_delivery: "Out for Delivery",
    delivered: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
  };
  return labels[status] ?? status.replaceAll("_", " ");
};

const statusClass = (status: string) => {
  if (status === "placed") return "bg-orange-100 text-orange-800";
  if (status === "preparing" || status === "accepted") return "bg-amber-100 text-amber-800";
  if (status === "ready") return "bg-blue-100 text-blue-800";
  if (status === "delivered") return "bg-green-100 text-green-800";
  return "bg-gray-100 text-gray-700";
};

export default function ManagerDashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<ManagerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setDashboard(await getManagerDashboard());
      setError("");
    } catch {
      setError("Could not load your restaurant dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(loadDashboard, 10000);

  if (loading) {
    return (
      <main className="customer-dashboard-background flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-600">Loading restaurant dashboard...</p>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="customer-dashboard-background flex min-h-screen items-center justify-center px-4">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p role="alert" className="text-sm text-red-700">
            {error || "Restaurant dashboard is not available."}
          </p>
          <button
            type="button"
            onClick={() => router.replace("/owner")}
            className="mt-4 text-sm font-semibold text-orange-800 hover:underline"
          >
            Check application status
          </button>
        </div>
      </main>
    );
  }

  return (
    <ManagerAppShell restaurant={dashboard.restaurant}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-white/75">
          Quick summary of your restaurant&apos;s orders and sales.
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Could not refresh the dashboard. Showing the last loaded data.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's Orders"
          value={dashboard.stats.todayOrders.toLocaleString()}
          icon={<ClipboardList size={17} />}
        />
        <StatCard
          label="Total Orders"
          value={dashboard.stats.totalOrders.toLocaleString()}
          icon={<Store size={17} />}
        />
        <StatCard
          label="Today's Sales"
          value={`₹${dashboard.stats.todaySales.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          icon={<Banknote size={17} />}
        />
        <StatCard
          label={`Customer rating · ${dashboard.rating.count} reviews`}
          value={
            dashboard.rating.average === null
              ? "—"
              : `${dashboard.rating.average.toFixed(1)} / 5`
          }
          icon={<Star size={17} />}
        />
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Orders</h2>
          <Link
            href="/owner/orders"
            className="text-xs font-semibold text-orange-800 hover:underline"
          >
            Manage Orders →
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200 text-[11px] font-semibold text-gray-600">
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentOrders.length ? (
                  dashboard.recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 last:border-0">
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-700">
                        {order.customer_name}
                      </td>
                      <td className="max-w-[260px] truncate px-4 py-3 text-xs text-gray-600">
                        {order.items || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">
                        ₹{Number(order.total_amount).toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(order.status)}`}>
                          {formatOrderStatus(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">
                      No orders yet. New customer orders will appear here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Recent Customer Reviews</h2>
        <div className="space-y-3">
          {dashboard.recentReviews.length ? (
            dashboard.recentReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-gray-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {review.customer_name}
                  </p>
                  <div
                    className="flex items-center gap-1 text-sm font-semibold text-amber-600"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    <Star size={15} fill="currentColor" aria-hidden="true" />
                    {review.rating}/5
                  </div>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-gray-600">{review.comment}</p>
                )}
                <p className="mt-2 text-xs text-gray-400">
                  {new Date(review.created_at).toLocaleDateString()}
                </p>
              </article>
            ))
          ) : (
            <p className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
              Customer reviews will appear here after delivered orders are rated.
            </p>
          )}
        </div>
      </section>
    </ManagerAppShell>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-600">{label}</p>
        <span className="text-orange-700">{icon}</span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-gray-950">{value}</p>
    </article>
  );
}
