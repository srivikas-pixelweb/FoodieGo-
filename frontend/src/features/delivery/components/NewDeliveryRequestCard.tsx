import { Bike, Clock3 } from "lucide-react";
import { DeliveryRoutePreview } from "@/features/delivery/components/DeliveryRoutePreview";
import {
  OrderDetails,
  type DeliveryRequestDetails,
} from "@/features/delivery/components/OrderDetails";

export type RequestStatus = "pending" | "accepted" | "rejected" | "expired";

type NewDeliveryRequestCardProps = {
  request: DeliveryRequestDetails;
  timeLeft: number;
  status: RequestStatus;
  onAccept: () => void;
  onReject: () => void;
};

export function NewDeliveryRequestCard({
  request,
  timeLeft,
  status,
  onAccept,
  onReject,
}: NewDeliveryRequestCardProps) {
  const isPending = status === "pending";
  const responseMessage =
    status === "pending"
      ? null
      : {
          accepted: "Order accepted. You can continue to the order details.",
          rejected: "Order rejected. You can wait for another request.",
          expired:
            "This request expired because no response was received in time.",
        }[status];

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Bike size={21} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-green-700">
              New request
            </p>
            <h2 className="truncate text-base font-bold text-gray-900">
              Order #{request.orderId}
            </h2>
          </div>
        </div>

        <div
          role="timer"
          aria-label={`${timeLeft} seconds to respond`}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 ${
            timeLeft <= 10 && isPending
              ? "bg-amber-50 text-amber-800"
              : "bg-gray-50 text-gray-700"
          }`}
        >
          <Clock3 size={17} aria-hidden="true" />
          <span className="text-sm font-semibold tabular-nums">
            00:{String(timeLeft).padStart(2, "0")}
          </span>
          <span className="text-xs text-gray-500">to respond</span>
        </div>
      </div>

      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
        <OrderDetails request={request} />
        <DeliveryRoutePreview />
      </div>

      <div className="grid gap-3 border-t border-gray-100 bg-gray-50/60 p-4 sm:grid-cols-2 sm:px-6">
        <button
          type="button"
          onClick={onReject}
          disabled={!isPending}
          className="min-h-11 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reject order
        </button>
        <button
          type="button"
          onClick={onAccept}
          disabled={!isPending}
          className="min-h-11 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Accept delivery
        </button>
      </div>

      {!isPending && (
        <p
          role="status"
          className={`mx-4 mb-4 rounded-lg p-3 text-center text-sm font-medium sm:mx-6 ${
            status === "accepted"
              ? "bg-green-50 text-green-800"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          {responseMessage}
        </p>
      )}
    </article>
  );
}
