"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isAxiosError } from "axios";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  PackageSearch,
  Star,
  UserRound,
} from "lucide-react";
import { DeliveryProgressCard } from "@/features/delivery/components/DeliveryProgressCard";
import { DeliveryInspirationCard } from "@/features/delivery/components/DeliveryInspirationCard";
import {
  getDeliveryDashboard,
  updateDeliveryStatus,
  type DeliveryDashboard,
} from "@/services/delivery.service";
import { notifyDataChange } from "@/hooks/usePolling";

function getCachedDeliveryName(): string | null {
  const cachedUser = sessionStorage.getItem("user");
  if (!cachedUser) return null;

  let user: unknown;
  try {
    user = JSON.parse(cachedUser);
  } catch (error: unknown) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }

  if (
    typeof user !== "object" ||
    user === null ||
    !("name" in user) ||
    typeof user.name !== "string"
  ) {
    return null;
  }

  return user.name.trim() || null;
}

export default function DeliveryPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DeliveryDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deliveryName, setDeliveryName] = useState<string | null>(null);
  const [updatingDeliveryStatus, setUpdatingDeliveryStatus] = useState(false);
  const [deliveryStatusError, setDeliveryStatusError] = useState<string | null>(
    null
  );
  const recentlyCompletedOrderId = useRef<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    let requestInProgress = false;
    let pollingTimer: number | undefined;

    const loadDashboard = async () => {
      if (!isCurrent || requestInProgress) return;
      const token = sessionStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        setLoading(false);
        return;
      }

      requestInProgress = true;
      try {
        const data = await getDeliveryDashboard(token);
        if (isCurrent) {
          setDashboard((current) => {
            const completedOrderId = recentlyCompletedOrderId.current;
            if (
              data.activeDelivery &&
              data.activeDelivery.orderId !== completedOrderId
            ) {
              recentlyCompletedOrderId.current = null;
            }

            if (
              completedOrderId &&
              !data.activeDelivery &&
              current?.activeDelivery?.orderId === completedOrderId
            ) {
              return { ...data, activeDelivery: current.activeDelivery };
            }

            return data;
          });
          setError(null);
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
        requestInProgress = false;
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    setDeliveryName(getCachedDeliveryName());
    void loadDashboard();
    pollingTimer = window.setInterval(() => {
      void loadDashboard();
    }, 5000);

    return () => {
      isCurrent = false;
      if (pollingTimer !== undefined) {
        window.clearInterval(pollingTimer);
      }
    };
  }, [router]);

  const handleUpdateDeliveryStatus = async (
    status: "picked_up" | "delivered"
  ) => {
    const activeDelivery = dashboard?.activeDelivery;
    const token = sessionStorage.getItem("token");

    if (!activeDelivery || !token || updatingDeliveryStatus) {
      if (!token) router.replace("/login");
      return;
    }

    setUpdatingDeliveryStatus(true);
    setDeliveryStatusError(null);
    try {
      const assignmentStatus = await updateDeliveryStatus(
        token,
        activeDelivery.orderId,
        status
      );

      setDashboard((current) => {
        if (!current?.activeDelivery) return current;

        if (assignmentStatus === "picked_up") {
          return {
            ...current,
            activeDelivery: {
              ...current.activeDelivery,
              assignmentStatus,
            },
          };
        }

        const completedTrip = {
          orderId: current.activeDelivery.orderId,
          restaurant: current.activeDelivery.restaurant,
          status: "delivered" as const,
        };
        recentlyCompletedOrderId.current = completedTrip.orderId;

        return {
          ...current,
          completedDeliveries: current.completedDeliveries + 1,
          activeDelivery: {
            ...current.activeDelivery,
            assignmentStatus,
          },
          recentTrips: [
            completedTrip,
            ...current.recentTrips.filter(
              (trip) => trip.orderId !== completedTrip.orderId
            ),
          ].slice(0, 5),
        };
      });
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

      setDeliveryStatusError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ||
              "Could not update delivery status."
          : requestError instanceof Error
            ? requestError.message
            : "Could not update delivery status."
      );
    } finally {
      setUpdatingDeliveryStatus(false);
    }
  };

  const availability = dashboard?.availabilityStatus;
  const availabilityStyles =
    availability === "online"
      ? "bg-green-50 text-green-800 ring-green-600/20"
      : availability === "busy"
        ? "bg-amber-50 text-amber-800 ring-amber-600/20"
        : "bg-gray-100 text-gray-700 ring-gray-500/20";

  return (
    <div className="mx-auto max-w-7xl">
      <header className="relative isolate mb-5 flex flex-col gap-5 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5 text-white shadow-sm backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full bg-orange-200/30 blur-3xl"
        />
        <div className="relative z-10">
          <p className="text-sm font-medium text-amber-100">
            Your delivery overview
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            {deliveryName ? `Welcome, ${deliveryName}` : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-amber-100">
            Ready for your next delivery? Your progress is waiting here.
          </p>
        </div>
        <Link
          href="/delivery/available-orders"
          className="relative z-10 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-amber-900"
        >
          Find available orders
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </header>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <DeliveryProgressCard
        delivery={dashboard?.activeDelivery ?? null}
        loading={loading}
        hasError={Boolean(error)}
        updating={updatingDeliveryStatus}
        updateError={deliveryStatusError}
        onUpdateStatus={(status) => void handleUpdateDeliveryStatus(status)}
      />

      <DeliveryInspirationCard />

      <section
        aria-label="Delivery summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Completed deliveries
              </p>
              <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900">
                {loading ? "…" : dashboard?.completedDeliveries ?? "—"}
              </p>
            </div>
            <span className="rounded-xl bg-green-50 p-3 text-green-700">
              <ClipboardCheck size={21} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {loading
              ? "Loading your delivery progress"
              : dashboard?.completedDeliveries === 1
                ? "A great start — keep it going!"
                : dashboard && dashboard.completedDeliveries > 1
                  ? "Thanks for helping orders reach their destination."
                  : dashboard
                    ? "Your first completed delivery will show up here."
                    : "Delivery progress is unavailable right now."}
          </p>
        </article>

        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Availability
              </p>
              <p
                className={`mt-2 text-2xl font-bold capitalize ${
                  availability === "online"
                    ? "text-green-700"
                    : availability === "busy"
                      ? "text-amber-700"
                      : "text-gray-800"
                }`}
              >
                {loading ? "Checking…" : availability ?? "Unavailable"}
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-inset ${availabilityStyles}`}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ${
                  availability === "online"
                    ? "bg-green-600"
                    : availability === "busy"
                      ? "bg-amber-600"
                      : "bg-gray-500"
                }`}
              />
            </span>
          </div>
          <Link
            href="/delivery/profile"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-amber-800 hover:text-amber-950 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            Manage availability
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </article>
      </section>

      <article className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-600">
              Customer rating
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900">
              {loading
                ? "…"
                : dashboard?.ratingAverage === null ||
                    dashboard?.ratingAverage === undefined
                  ? "—"
                  : `${dashboard.ratingAverage.toFixed(1)} / 5`}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {dashboard?.ratingCount ?? 0} customer reviews
            </p>
          </div>
          <span className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Star size={21} fill="currentColor" aria-hidden="true" />
          </span>
        </div>
      </article>

      <section aria-labelledby="recent-deliveries-heading" className="mt-7">
        <div className="mb-3">
          <h2
            id="recent-deliveries-heading"
            className="text-lg font-bold text-gray-900"
          >
            Recent completed deliveries
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            A quick look at your latest completed trips.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600">
                    Order ID
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600">
                    Restaurant
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-5 text-sm text-gray-500">
                      Loading your recent deliveries…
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
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50/80"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-gray-800">
                        {trip.orderId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                        {trip.restaurant}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold capitalize text-green-800">
                          <CheckCircle2 size={13} aria-hidden="true" />
                          {trip.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-4 py-8">
                      <div className="mx-auto flex max-w-sm flex-col items-center text-center">
                        <span className="rounded-full bg-amber-50 p-3 text-amber-800">
                          <PackageSearch size={22} aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-sm font-semibold text-gray-900">
                          No completed deliveries yet
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          New orders are a great way to get started.
                        </p>
                        <Link
                          href="/delivery/available-orders"
                          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-amber-800 hover:text-amber-950"
                        >
                          Browse available orders
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="delivery-reviews-heading" className="mt-7">
        <div className="mb-3">
          <h2
            id="delivery-reviews-heading"
            className="text-lg font-bold text-gray-900"
          >
            Recent Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Feedback customers left about your deliveries.
          </p>
        </div>
        <div className="space-y-3">
          {dashboard?.recentReviews.length ? (
            dashboard.recentReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {review.customer}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {review.restaurant} · Order #{review.orderId.slice(0, 8)}
                    </p>
                  </div>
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
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </article>
            ))
          ) : (
            <p className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
              Customer feedback will appear here after your deliveries are rated.
            </p>
          )}
        </div>
      </section>

      <nav aria-label="Quick links" className="mt-5 grid gap-3 sm:grid-cols-2">
        <Link
          href="/delivery/available-orders"
          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-amber-200 hover:bg-amber-50/50"
        >
          <PackageSearch
            size={19}
            className="text-amber-800"
            aria-hidden="true"
          />
          Browse available orders
          <ArrowRight
            size={15}
            className="ml-auto text-gray-400"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/delivery/profile"
          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-amber-200 hover:bg-amber-50/50"
        >
          <UserRound
            size={19}
            className="text-amber-800"
            aria-hidden="true"
          />
          Update your profile
          <ArrowRight
            size={15}
            className="ml-auto text-gray-400"
            aria-hidden="true"
          />
        </Link>
      </nav>
    </div>
  );
}
