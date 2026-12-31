import Link from "next/link";
import { ArrowRight, Bike, Check, PackageCheck } from "lucide-react";
import type { DeliveryDashboard } from "@/services/delivery.service";

type ActiveDelivery = NonNullable<DeliveryDashboard["activeDelivery"]>;

function getCurrentStep(delivery: ActiveDelivery): number {
  if (delivery.assignmentStatus === "delivered") return 2;
  if (delivery.assignmentStatus === "picked_up") return 1;
  return 0;
}

export function DeliveryProgressCard({
  delivery,
  loading,
  hasError,
  updating,
  updateError,
  onUpdateStatus,
}: {
  delivery: ActiveDelivery | null;
  loading: boolean;
  hasError: boolean;
  updating: boolean;
  updateError: string | null;
  onUpdateStatus: (status: "picked_up" | "delivered") => void;
}) {
  if (hasError) return null;

  const currentStep = delivery ? getCurrentStep(delivery) : 0;
  const progressSteps = [
    "Picking up order",
    "Out for delivery",
    "Delivered",
  ];

  return (
    <section
      aria-labelledby="delivery-progress-heading"
      className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
        <h2
          id="delivery-progress-heading"
          className="text-lg font-bold text-gray-900"
        >
          Delivery progress
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Follow the status of your current delivery.
        </p>
      </div>

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-pulse space-y-4 p-5 sm:p-6"
        >
          <span className="sr-only">Loading delivery progress</span>
          <div aria-hidden="true" className="h-4 w-44 rounded bg-gray-100" />
          <div aria-hidden="true" className="h-2 w-full rounded bg-gray-100" />
          <div aria-hidden="true" className="h-4 w-64 rounded bg-gray-100" />
        </div>
      ) : delivery ? (
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                <Bike size={21} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                  Order #{delivery.orderId}
                </p>
                <p className="truncate text-sm font-semibold text-gray-900">
                  {delivery.restaurant}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-green-600"
              />
              {delivery.assignmentStatus === "delivered"
                ? "Delivered"
                : delivery.assignmentStatus === "picked_up"
                  ? "Out for delivery"
                  : "Picking up order"}
            </span>
          </div>

          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Order status:{" "}
            <span className="font-semibold capitalize">
              {delivery.orderStatus.replaceAll("_", " ")}
            </span>
          </p>

          <dl className="mt-4 grid gap-4 rounded-lg border border-gray-100 p-4 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="font-medium text-gray-500">Restaurant pickup</dt>
              <dd className="mt-1 font-semibold text-gray-900">
                {delivery.restaurant}
              </dd>
              <dd className="break-words text-gray-600">
                {delivery.restaurantAddress}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-medium text-gray-500">Customer drop-off</dt>
              <dd className="mt-1 font-semibold text-gray-900">
                {delivery.customerName}
              </dd>
              <dd className="break-words text-gray-600">
                {delivery.deliveryAddress}, {delivery.deliveryCity}{" "}
                {delivery.deliveryPincode}
              </dd>
            </div>
            <div className="min-w-0 sm:col-span-2">
              <dt className="font-medium text-gray-500">Items</dt>
              <dd className="mt-1 break-words text-gray-900">
                {delivery.items.length
                  ? delivery.items
                      .map((item) => `${item.quantity} × ${item.name}`)
                      .join(", ")
                  : "Order details unavailable"}
              </dd>
            </div>
          </dl>

          <div className="mt-7">
            <div
              role="progressbar"
              aria-label="Delivery milestones"
              aria-valuemin={0}
              aria-valuemax={2}
              aria-valuenow={currentStep}
              aria-valuetext={`${progressSteps[currentStep]}; step ${currentStep + 1} of ${progressSteps.length}`}
              className="relative mx-5 h-8"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gray-100"
              />
              <div
                aria-hidden="true"
                className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-green-600 transition-all duration-700 ease-in-out motion-reduce:transition-none"
                style={{ width: `${(currentStep / 2) * 100}%` }}
              />
              {progressSteps.map((step, index) => {
                const isComplete = index < currentStep;
                const isCurrent = index === currentStep;
                return (
                  <span
                    key={step}
                    aria-hidden="true"
                    className={`absolute top-1/2 z-10 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 ${
                      isComplete
                        ? "border-green-600 bg-green-600 text-white"
                        : isCurrent
                          ? "border-green-600 bg-white ring-4 ring-green-50"
                          : "border-gray-200 bg-white"
                    }`}
                    style={{ left: `${(index / (progressSteps.length - 1)) * 100}%` }}
                  >
                    {isComplete && <Check size={10} strokeWidth={3} />}
                  </span>
                );
              })}
              <span
                aria-hidden="true"
                className="absolute top-1/2 z-20 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-green-600 bg-white shadow-md transition-[left] duration-700 ease-in-out motion-reduce:transition-none"
                style={{ left: `${(currentStep / 2) * 100}%` }}
              >
                <img
                  src="/images/foodiego-delivery-rider.png"
                  alt=""
                  className="h-7 w-7 object-contain"
                />
              </span>
            </div>
            <ol className="grid grid-cols-3">
              {progressSteps.map((step, index) => {
                const isComplete = index < currentStep;
                const isCurrent = index === currentStep;

                return (
                  <li
                    key={step}
                    className={`flex flex-col items-center text-center text-xs ${
                      isCurrent || isComplete
                        ? "font-semibold text-gray-900"
                        : "text-gray-400"
                    }`}
                  >
                    <span>{step}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm text-gray-600">
            <PackageCheck
              size={17}
              aria-hidden="true"
              className="shrink-0 text-green-700"
            />
            {currentStep === 2
              ? "You marked this delivery as delivered."
              : currentStep === 1
                ? "The order is picked up and on its way to the customer."
                : delivery.assignmentStatus === "assigned"
                  ? "Your order is assigned and waiting to be accepted."
                  : delivery.orderStatus === "ready"
                    ? "The restaurant is ready. Pick up the order to continue."
                    : "You accepted the delivery. Pickup will be available when the restaurant marks the order ready."}
          </p>

          {updateError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {updateError}
            </p>
          )}

          {delivery.assignmentStatus === "accepted" && (
            <button
              type="button"
              onClick={() => onUpdateStatus("picked_up")}
              disabled={updating || delivery.orderStatus !== "ready"}
              className="mt-5 w-full rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updating
                ? "Updating..."
                : delivery.orderStatus === "ready"
                  ? "Mark order picked up"
                  : "Waiting for restaurant to mark ready"}
            </button>
          )}

          {delivery.assignmentStatus === "picked_up" && (
            <button
              type="button"
              onClick={() => onUpdateStatus("delivered")}
              disabled={updating}
              className="mt-5 w-full rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updating ? "Updating..." : "Mark delivered"}
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-gray-600">
            You don’t have an active delivery right now.
          </p>
          <Link
            href="/delivery/available-orders"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-amber-800 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
          >
            Browse orders
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}
