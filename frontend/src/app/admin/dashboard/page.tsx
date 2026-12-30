"use client";

import { useCallback, useState } from "react";

import {
  getAdminStats,
  AdminStats,
} from "@/features/admin/services/admin.services";

import DashboardHeader from "@/features/admin/components/DashboardHeader";
import StatsCards, {
  Stat,
} from "@/features/admin/components/StatsCards";

import OrdersOverview from "@/features/admin/components/OrdersOverview";
import PendingApprovals from "@/features/admin/components/PendingApproval";
import RecentOrders from "@/features/admin/components/RecentOrder";
import RecentRegistrations from "@/features/admin/components/RecentRegistration";
import { usePolling } from "@/hooks/usePolling";

export default function DashboardPage() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data: AdminStats = await getAdminStats();

      const formattedStats: Stat[] = [
        {
          title: "Total Users",
          value: data.totalUsers.toLocaleString("en-IN"),
          change: "Registered users",
          icon: "♟",
        },
        {
          title: "Total Restaurants",
          value: data.totalRestaurants.toLocaleString("en-IN"),
          change: `${data.activeRestaurants} active - ${data.pendingRestaurants} pending`,
          icon: "▣",
        },
        {
          title: "Total Orders",
          value: data.totalOrders.toLocaleString("en-IN"),
          change: "Total orders",
          icon: "▤",
        },
        {
          title: "Total Revenue",
          value: `₹${data.totalRevenue.toLocaleString("en-IN")}`,
          change: "Completed orders",
          icon: "₹",
        },
      ];

      setStats(formattedStats);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        "Failed to load dashboard statistics. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(fetchStats, 10000);

  return (
    <div className="min-h-screen bg-[#f8f8f8]">

      {/* Header */}
      <DashboardHeader
        loading={loading}
        onRefresh={fetchStats}
      />

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}

          <button
            onClick={fetchStats}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <StatsCards
        stats={stats}
        loading={loading}
      />

      {/* Chart and Approvals */}
      <div className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <OrdersOverview />
        <PendingApprovals />
      </div>

      {/* Recent Orders and Registrations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <RecentOrders />
        <RecentRegistrations />
      </div>

    </div>
  );
}