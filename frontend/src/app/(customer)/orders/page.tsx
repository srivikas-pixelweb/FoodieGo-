"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { ArrowRight, PackageCheck, ShoppingBag } from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";
import {
  getCustomerOrders,
  type CustomerOrder,
} from "@/services/order.service";

const ORDERS_PER_PAGE = 5;

export default function OrdersPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [visibleCount, setVisibleCount] = useState(ORDERS_PER_PAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      if (!sessionStorage.getItem("token")) {
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      setIsAuthenticated(true);
      try {
        const result = await getCustomerOrders();
        if (active) {
          setOrders(result);
        }
      } catch (requestError: unknown) {
        if (active) {
          setError(
            isAxiosError<{ message?: string }>(requestError)
              ? requestError.response?.data?.message ??
                  "Could not load your orders."
              : "Could not load your orders."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const visibleOrders = orders.slice(0, visibleCount);

  return (
    <main className="customer-dashboard-background min-h-[60vh] px-4 py-10">
      <section className="dashboard-stagger-sections mx-auto max-w-5xl space-y-5">
        <h1 className="text-2xl font-bold text-[#222222]">Your orders</h1>
        {isAuthenticated === false ? (
          <LoginPrompt message="Please log in first to view your orders." />
        ) : isAuthenticated ? (
          <>
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            {loading ? (
              <p className="text-sm text-[#78716C]">Loading your orders...</p>
            ) : error ? null : orders.length === 0 ? (
              <section className="rounded-2xl border border-[#EAE6E3] bg-white p-8 text-center">
                <ShoppingBag
                  size={36}
                  className="mx-auto text-orange-700"
                  aria-hidden="true"
                />
                <h2 className="mt-4 text-lg font-bold text-gray-900">
                  No orders yet
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Browse restaurants and place your first order.
                </p>
                <Link
                  href="/restaurants"
                  className="mt-5 inline-flex rounded-lg bg-orange-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-800"
                >
                  Browse restaurants
                </Link>
              </section>
            ) : (
              <ul className="space-y-3">
                {visibleOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE6E3] bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <PackageCheck
                        size={20}
                        className="mt-0.5 shrink-0 text-orange-700"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <h2 className="truncate font-semibold text-gray-900">
                          {order.restaurant_name}
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                          Order #{order.id.slice(0, 8)} ·{" "}
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold capitalize text-orange-800">
                        {order.status.replace(/_/g, " ")}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {new Intl.NumberFormat("en-IN", {
                          style: "currency",
                          currency: "INR",
                        }).format(Number(order.total_amount))}
                      </span>
                      <Link
                        href={`/orders/${encodeURIComponent(order.id)}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-orange-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
                      >
                        {order.status === "delivered" && !order.has_review
                          ? "Leave a review"
                          : "Track order"}
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {visibleOrders.length < orders.length && (
              <div className="mt-5 text-center">
                <p className="text-xs text-gray-500">
                  Showing {visibleOrders.length} of {orders.length} orders
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) => count + ORDERS_PER_PAGE)
                  }
                  className="mt-2 min-h-10 rounded-lg border border-orange-700 px-4 py-2 text-sm font-semibold text-orange-700 transition hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
                >
                  Show older orders
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-[#78716C]">Checking your login...</p>
        )}
      </section>
    </main>
  );
}