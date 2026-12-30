"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import {
  acceptDeliveryOrder,
  getAvailableOrders,
  rejectDeliveryOrder,
  type AvailableDeliveryOrder,
  type DeliveryProfile,
} from "@/services/delivery.service";
import { notifyDataChange } from "@/hooks/usePolling";

export default function AvailableOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<AvailableDeliveryOrder[]>([]);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<DeliveryProfile["availabilityStatus"] | null>(null);
  const [hasActiveDelivery, setHasActiveDelivery] = useState(false);
  const [loading, setLoading] = useState(true);
  const [respondingActions, setRespondingActions] = useState<
    Record<string, "accept" | "reject">
  >({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    let requestInProgress = false;
    let pollingTimer: number | undefined;

    const stopPolling = () => {
      if (pollingTimer !== undefined) {
        window.clearInterval(pollingTimer);
      }
    };

    const loadOrders = async () => {
      if (!isCurrent || requestInProgress) return;
      requestInProgress = true;
      const token = sessionStorage.getItem("token");

      if (!token) {
        if (isCurrent) {
          isCurrent = false;
          stopPolling();
          router.replace("/login");
          setLoading(false);
        }
        requestInProgress = false;
        return;
      }

      try {
        const result = await getAvailableOrders(token);
        if (isCurrent) {
          setOrders(result.availableOrders);
          setAvailabilityStatus(result.availabilityStatus);
          setHasActiveDelivery(result.hasActiveDelivery);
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
                  "Could not load available orders."
              : "Could not load available orders."
          );
        }
      } finally {
        requestInProgress = false;
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    pollingTimer = window.setInterval(() => {
      void loadOrders();
    }, 5000);
    void loadOrders();

    return () => {
      isCurrent = false;
      stopPolling();
    };
  }, [router]);

  const handleAcceptOrder = async (order: AvailableDeliveryOrder) => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setRespondingActions((current) => ({
      ...current,
      [order.orderId]: "accept",
    }));
    setError(null);
    setSuccess(null);

    try {
      await acceptDeliveryOrder(token, order.assignmentId);
      setOrders((currentOrders) =>
        currentOrders.filter(
          (currentOrder) =>
            currentOrder.assignmentId !== order.assignmentId
        )
      );
      setHasActiveDelivery(true);
      setSuccess(`Order ${order.orderId} accepted.`);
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

      setError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ||
              "Could not accept this order. Refresh and try again."
          : "Could not accept this order. Refresh and try again."
      );
    } finally {
      setRespondingActions((current) => {
        const next = { ...current };
        delete next[order.orderId];
        return next;
      });
    }
  };

  const handleRejectOrder = async (order: AvailableDeliveryOrder) => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setRespondingActions((current) => ({
      ...current,
      [order.orderId]: "reject",
    }));
    setError(null);
    setSuccess(null);

    try {
      await rejectDeliveryOrder(token, order.orderId);
      setOrders((currentOrders) =>
        currentOrders.filter(
          (currentOrder) => currentOrder.orderId !== order.orderId
        )
      );
      setSuccess(`Order ${order.orderId} rejected.`);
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

      setError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ||
              "Could not reject this order. Refresh and try again."
          : "Could not reject this order. Refresh and try again."
      );
    } finally {
      setRespondingActions((current) => {
        const next = { ...current };
        delete next[order.orderId];
        return next;
      });
    }
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Available Orders</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review restaurant-accepted orders, including those still being
          prepared.
        </p>
      </header>

      {availabilityStatus && availabilityStatus !== "online" && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p>
            You are {availabilityStatus}. Set your availability to online to
            receive orders.
          </p>
          <Link
            href="/delivery/profile"
            className="w-fit rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900"
          >
            Manage availability
          </Link>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 break-words rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 [overflow-wrap:anywhere]"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="mb-4 break-words rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 [overflow-wrap:anywhere]"
        >
          {success}
        </p>
      )}

      {loading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading available orders…
        </div>
      ) : error && !availabilityStatus ? null : hasActiveDelivery ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 p-8 text-center">
          <h2 className="font-semibold text-blue-900">Delivery in progress</h2>
          <p className="mt-1 text-sm text-blue-800">
            {orders.length === 0
              ? "No other offers are available right now."
              : orders.length === 1
                ? "1 other offer remains unaccepted."
                : `${orders.length} other offers remain unaccepted.`}{" "}
            Complete this delivery before accepting another offer.
          </p>
          <Link
            href="/delivery/dashboard"
            className="mt-4 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900"
          >
            View active delivery
          </Link>
        </div>
      ) : availabilityStatus !== "online" ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Go online to see available delivery orders.
        </div>
      ) : orders.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h2 className="font-semibold text-gray-900">No orders available</h2>
          <p className="mt-1 text-sm text-gray-500">
            New restaurant-accepted orders will appear here.
          </p>
        </div>
      ) : (
        <div className="grid items-stretch gap-4 lg:grid-cols-2">
          {orders.map((order) => {
            const statusLabel =
              order.orderStatus === "accepted"
                ? "Accepted"
                : order.orderStatus === "preparing"
                  ? "Preparing"
                  : "Ready";
            const statusDescription =
              order.orderStatus === "accepted"
                ? "Accepted by restaurant"
                : order.orderStatus === "preparing"
                  ? "Restaurant is preparing this order"
                  : "Ready for pickup";

            return (
              <article
                key={order.orderId}
                className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                      {statusDescription}
                    </p>
                    <h2 className="mt-1 break-words text-sm font-bold text-gray-900 [overflow-wrap:anywhere]">
                      Order {order.orderId}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      order.orderStatus === "ready"
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <dl className="mt-4 min-w-0 space-y-4 text-sm">
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-gray-500">
                      Restaurant pickup
                    </dt>
                    <dd className="mt-1 break-words font-semibold text-gray-900 [overflow-wrap:anywhere]">
                      {order.restaurantName}
                    </dd>
                    <dd className="break-words text-gray-600 [overflow-wrap:anywhere]">
                      {order.restaurantAddress}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-gray-500">
                      Customer drop-off
                    </dt>
                    <dd className="mt-1 break-words font-semibold text-gray-900 [overflow-wrap:anywhere]">
                      {order.customerName}
                    </dd>
                    <dd className="break-words text-gray-600 [overflow-wrap:anywhere]">
                      {order.deliveryAddress}, {order.deliveryCity}{" "}
                      {order.deliveryPincode}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-gray-500">Items</dt>
                    <dd className="mt-1 break-words text-gray-700 [overflow-wrap:anywhere]">
                      {order.items.length
                        ? order.items
                            .map((item) => `${item.quantity} × ${item.name}`)
                            .join(", ")
                        : "Order details unavailable"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    onClick={() => void handleAcceptOrder(order)}
                    disabled={respondingActions[order.orderId] !== undefined}
                    className="w-full rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {respondingActions[order.orderId] === "accept"
                      ? "Accepting…"
                      : "Accept delivery"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRejectOrder(order)}
                    disabled={respondingActions[order.orderId] !== undefined}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {respondingActions[order.orderId] === "reject"
                      ? "Rejecting…"
                      : "Reject request"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
