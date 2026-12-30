"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  Check,
  Clock3,
  PackageCheck,
  Phone,
  Star,
  Store,
  Truck,
} from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";
import OrderReviewForm from "@/features/customer/components/OrderReviewForm";
import {
  type CustomerOrderReview,
  cancelCustomerOrder,
  getCustomerOrderTracking,
  type CustomerOrderTracking,
} from "@/services/order.service";

const REFRESH_INTERVAL_MS = 5000;

const restaurantSteps = [
  { status: "placed", label: "Order placed" },
  { status: "accepted", label: "Accepted by restaurant" },
  { status: "preparing", label: "Preparing your order" },
  { status: "ready", label: "Ready for pickup" },
];

const deliverySteps = [
  { status: "assigned", label: "Partner assigned" },
  { status: "accepted", label: "Partner accepted" },
  { status: "picked_up", label: "Picked up" },
  { status: "delivered", label: "Delivered" },
];

const formatCurrency = (amount: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(amount));

const formatStatus = (status: string) =>
  status.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function getRestaurantStep(status: string) {
  if (status === "out_for_delivery" || status === "delivered") {
    return restaurantSteps.length - 1;
  }

  return restaurantSteps.findIndex((step) => step.status === status);
}

function getDeliveryStep(status: CustomerOrderTracking["deliveryStatus"]) {
  return status
    ? deliverySteps.findIndex((step) => step.status === status)
    : -1;
}

function StatusTimeline({
  title,
  icon,
  steps,
  currentStep,
}: {
  title: string;
  icon: React.ReactNode;
  steps: { status: string; label: string }[];
  currentStep: number;
}) {
  return (
    <section className="rounded-2xl border border-[#EAE6E3] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="text-orange-700">{icon}</span>
        <h2 className="font-bold text-[#222222]">{title}</h2>
      </div>
      <ol className="mt-5 space-y-4">
        {steps.map((step, index) => {
          const isComplete = currentStep >= 0 && index < currentStep;
          const isCurrent = currentStep === index;
          const isReached = currentStep >= index;

          return (
            <li key={step.status} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                  isReached
                    ? "border-orange-700 bg-orange-700 text-white"
                    : "border-gray-200 bg-white text-gray-400"
                }`}
              >
                {isComplete ? (
                  <Check size={15} strokeWidth={3} />
                ) : (
                  <span className="text-xs font-semibold">{index + 1}</span>
                )}
              </span>
              <span
                className={`text-sm ${
                  isCurrent
                    ? "font-bold text-gray-900"
                    : isComplete
                      ? "font-medium text-gray-700"
                      : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
              {isCurrent && (
                <span className="ml-auto rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-800">
                  Current
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function ReviewRating({
  label,
  rating,
  comment,
}: {
  label: string;
  rating: number | null;
  comment: string | null;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-800">{label}</p>
      {rating === null ? (
        <p className="mt-2 text-sm text-gray-500">Not rated</p>
      ) : (
        <div
          className="mt-2 flex items-center gap-1 text-amber-500"
          aria-label={`${rating} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={17}
              aria-hidden="true"
              fill={star <= rating ? "currentColor" : "none"}
            />
          ))}
          <span className="ml-1 text-sm font-semibold text-gray-700">
            {rating}/5
          </span>
        </div>
      )}
      {comment && <p className="mt-2 text-sm text-gray-600">{comment}</p>}
    </div>
  );
}

export default function OrderTrackingPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [order, setOrder] = useState<CustomerOrderTracking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const cancelledOrderIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const loadTracking = async (initialLoad = false) => {
      if (!sessionStorage.getItem("token")) {
        if (active) {
          setIsAuthenticated(false);
          setLoading(false);
        }
        return;
      }

      setIsAuthenticated(true);
      if (initialLoad) setLoading(true);

      try {
        const result = await getCustomerOrderTracking(orderId);
        // Skip a refresh that was already on its way when the order was cancelled.
        const isOutdated =
          cancelledOrderIdRef.current === orderId &&
          result.restaurantStatus === "placed";
        if (active && !isOutdated) {
          setOrder(result);
          setError(null);
        }
      } catch (requestError: unknown) {
        if (active) {
          setError(
            isAxiosError<{ message?: string }>(requestError)
              ? requestError.response?.data?.message ??
                  "Could not load tracking for this order."
              : "Could not load tracking for this order."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(() => {
            void loadTracking();
          }, REFRESH_INTERVAL_MS);
        }
      }
    };

    void loadTracking(true);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (cancelling || !window.confirm("Cancel this order?")) return;

    setCancelling(true);
    setCancelError(null);
    try {
      await cancelCustomerOrder(orderId);
      cancelledOrderIdRef.current = orderId;
      setOrder((current) =>
        current
          ? {
              ...current,
              restaurantStatus: "cancelled",
              overallStatus: "cancelled",
            }
          : current
      );
    } catch (requestError: unknown) {
      setCancelError(
        isAxiosError(requestError) && requestError.response?.status === 400
          ? "Could not cancel this order. The restaurant may have already accepted or rejected it."
          : "Could not cancel this order. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (isAuthenticated === false) {
    return (
      <main className="customer-dashboard-background min-h-[60vh] px-4 py-10">
        <div className="dashboard-enter-up mx-auto max-w-3xl">
          <LoginPrompt message="Please log in to track this order." />
        </div>
      </main>
    );
  }

  return (
    <main className="customer-dashboard-background min-h-[60vh] px-4 py-8 sm:py-10">
      <div className="dashboard-stagger-sections mx-auto max-w-5xl space-y-5">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-orange-800 hover:text-orange-900"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to My Orders
        </Link>

        {loading && !order ? (
          <p role="status" className="text-sm text-[#78716C]">
            Loading order tracking...
          </p>
        ) : error && !order ? (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </section>
        ) : order ? (
          <>
            <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#EAE6E3] bg-white p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-orange-800">
                  Order tracking
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[#222222]">
                  Order #{order.orderId.slice(0, 8)}
                </h1>
                <p className="mt-1 text-sm text-gray-600">
                  {order.restaurantName}
                </p>
              </div>
              <div className="rounded-xl bg-orange-50 px-4 py-3">
                <p className="text-xs text-orange-900">Order status</p>
                <p className="mt-1 font-bold capitalize text-orange-900">
                  {formatStatus(order.overallStatus)}
                </p>
              </div>
            </header>

            {error && (
              <p
                role="status"
                className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
              >
                Could not refresh order status. Showing the latest available update.
              </p>
            )}

            {cancelError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {cancelError}
              </p>
            )}

            {order.restaurantStatus === "placed" && (
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE6E3] bg-white p-5">
                <p className="text-sm text-gray-600">
                  You can cancel until the restaurant accepts your order.
                </p>
                <button
                  type="button"
                  onClick={() => void handleCancelOrder()}
                  disabled={cancelling}
                  className="min-h-10 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cancelling ? "Cancelling..." : "Cancel order"}
                </button>
              </section>
            )}

            {order.restaurantStatus === "rejected" ||
            order.restaurantStatus === "cancelled" ? (
              <section className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                This order was {order.restaurantStatus}.
              </section>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                <StatusTimeline
                  title="Restaurant progress"
                  icon={<Store size={18} aria-hidden="true" />}
                  steps={restaurantSteps}
                  currentStep={getRestaurantStep(order.restaurantStatus)}
                />
                <section className="rounded-2xl border border-[#EAE6E3] bg-white p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <Truck
                      size={18}
                      aria-hidden="true"
                      className="text-orange-700"
                    />
                    <h2 className="font-bold text-[#222222]">
                      Delivery progress
                    </h2>
                  </div>
                  {order.deliveryPartner ? (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8F7F6] p-4">
                      <div>
                        <p className="text-xs text-gray-500">
                          Delivery partner
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {order.deliveryPartner.name}
                        </p>
                      </div>
                      {order.deliveryPartner.phone && (
                        <a
                          href={`tel:${order.deliveryPartner.phone}`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#EAE6E3] bg-white px-3 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                        >
                          <Phone size={15} aria-hidden="true" />
                          Call
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-xl bg-[#F8F7F6] p-4 text-sm text-gray-600">
                      A delivery partner will appear here once assigned.
                    </p>
                  )}
                  {order.deliveryStatus ? (
                    <ol className="mt-5 space-y-4">
                      {deliverySteps.map((step, index) => {
                        const currentStep = getDeliveryStep(order.deliveryStatus);
                        const isComplete = index < currentStep;
                        const isReached = index <= currentStep;

                        return (
                          <li
                            key={step.status}
                            className="flex items-center gap-3"
                          >
                            <span
                              aria-hidden="true"
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                                isReached
                                  ? "border-orange-700 bg-orange-700 text-white"
                                  : "border-gray-200 bg-white text-gray-400"
                              }`}
                            >
                              {isComplete ? (
                                <Check size={15} strokeWidth={3} />
                              ) : (
                                <span className="text-xs font-semibold">
                                  {index + 1}
                                </span>
                              )}
                            </span>
                            <span
                              className={`text-sm ${
                                index === currentStep
                                  ? "font-bold text-gray-900"
                                  : isComplete
                                    ? "font-medium text-gray-700"
                                    : "text-gray-400"
                              }`}
                            >
                              {step.label}
                            </span>
                            {index === currentStep && (
                              <span className="ml-auto rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-800">
                                Current
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                      <Clock3 size={16} aria-hidden="true" />
                      Waiting for a delivery partner.
                    </div>
                  )}
                </section>
              </div>
            )}

            <section className="rounded-2xl border border-[#EAE6E3] bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <PackageCheck
                  size={18}
                  aria-hidden="true"
                  className="text-orange-700"
                />
                <h2 className="font-bold text-[#222222]">Order summary</h2>
              </div>
              <ul className="mt-4 divide-y divide-gray-100">
                {order.items.map((item, index) => (
                  <li
                    key={`${item.name}-${index}`}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="text-gray-700">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(Number(item.price) * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-4">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </section>

            {order.overallStatus === "delivered" &&
              (order.review ? (
                <section className="rounded-2xl border border-[#EAE6E3] bg-white p-5 sm:p-6">
                  <h2 className="text-lg font-bold text-[#222222]">
                    Your review
                  </h2>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <ReviewRating
                      label={order.restaurantName}
                      rating={order.review.restaurantRating}
                      comment={order.review.restaurantComment}
                    />
                    <ReviewRating
                      label={order.deliveryPartner?.name ?? "Delivery partner"}
                      rating={order.review.deliveryRating}
                      comment={order.review.deliveryComment}
                    />
                  </div>
                </section>
              ) : (
                <OrderReviewForm
                  orderId={order.orderId}
                  restaurantName={order.restaurantName}
                  deliveryPartnerName={
                    order.deliveryPartner?.name ?? "your delivery partner"
                  }
                  onSubmitted={(review: CustomerOrderReview) => {
                    setOrder((current) =>
                      current ? { ...current, review } : current
                    );
                  }}
                />
              ))}

            <p className="flex items-center justify-center gap-2 text-center text-xs text-gray-500">
              <Clock3 size={14} aria-hidden="true" />
              Status refreshes automatically every 5 seconds.
            </p>
          </>
        ) : (
          <p role="status" className="text-sm text-[#78716C]">
            Checking your login...
          </p>
        )}
      </div>
    </main>
  );
}
