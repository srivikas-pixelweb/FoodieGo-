"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getManagerOrders,
  getManagerRestaurant,
  type ManagerRestaurant,
} from "@/features/restaurant/services/manager.service";
import ManagerLogoutButton from "@/features/restaurant/components/ManagerLogoutButton";

const reviewText: Record<string, string> = {
  pending: "Your restaurant application is being reviewed by FoodieGo Admin.",
  rejected:
    "Your application was rejected. Update your restaurant details and submit it again.",
  suspended:
    "This restaurant is suspended. Please contact FoodieGo Admin for help.",
};

const unfinishedStatuses = ["placed", "accepted", "preparing"];

export default function ManagerHomePage() {
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<ManagerRestaurant | null>(null);
  const [unfinishedOrders, setUnfinishedOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRestaurant = useCallback(async () => {
    setError("");
    try {
      const data = await getManagerRestaurant();
      setRestaurant(data);
      if (!data) {
        router.replace("/owner/register");
      } else if (data.status === "approved") {
        router.replace("/owner/dashboard");
      } else {
        const { orders } = await getManagerOrders();
        setUnfinishedOrders(
          orders.filter((order) => unfinishedStatuses.includes(order.status))
            .length
        );
      }
    } catch {
      setError("Could not check your restaurant application.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadRestaurant();
  }, [loadRestaurant]);

  if (loading) {
    return (
      <main className="customer-dashboard-background flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-600">Checking restaurant application...</p>
      </main>
    );
  }

  return (
    <main className="customer-dashboard-background flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-5 flex justify-end">
          <ManagerLogoutButton />
        </div>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-2xl text-orange-800">
          {restaurant?.status === "rejected" ? "!" : "…"}
        </div>
        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          {restaurant?.status === "rejected"
            ? "Update your application"
            : restaurant?.status === "suspended"
              ? "Restaurant suspended"
              : "Application under review"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">
          {error || reviewText[restaurant?.status ?? "pending"]}
        </p>
        {unfinishedOrders > 0 && (
          <p className="mt-3 text-sm font-semibold text-gray-900">
            You still have {unfinishedOrders} unfinished{" "}
            {unfinishedOrders === 1 ? "order" : "orders"}.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {unfinishedOrders > 0 && (
            <Link
              href="/owner/orders"
              className="rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800"
            >
              Manage orders
            </Link>
          )}
          {restaurant?.status === "rejected" && (
            <button
              type="button"
              onClick={() => router.push("/owner/register")}
              className="rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800"
            >
              Edit and resubmit
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadRestaurant()}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Check status
          </button>
        </div>
      </section>
    </main>
  );
}
