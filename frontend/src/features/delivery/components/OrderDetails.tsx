import { MapPin, ShoppingBag, Star, UtensilsCrossed } from "lucide-react";

export type DeliveryRequestDetails = {
  orderId: string;
  restaurant: string;
  restaurantDistance: string;
  restaurantRating: string;
  restaurantReviews: string;
  customerAddress: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
};

export function OrderDetails({
  request,
}: {
  request: DeliveryRequestDetails;
}) {
  return (
    <div className="min-w-0">
      <section className="flex items-center gap-4 border-b border-gray-100 pb-5">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-800 sm:h-20 sm:w-20"
        >
          <UtensilsCrossed size={30} strokeWidth={1.8} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Pickup restaurant
          </p>
          <h2 className="mt-1 truncate text-lg font-bold text-gray-900 sm:text-xl">
            {request.restaurant}
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 sm:text-sm">
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} aria-hidden="true" />
              {request.restaurantDistance}
            </span>
            <span className="inline-flex items-center gap-1">
              <Star
                size={14}
                aria-hidden="true"
                className="fill-amber-400 text-amber-400"
              />
              <span className="font-semibold text-gray-700">
                {request.restaurantRating}
              </span>
              <span>({request.restaurantReviews})</span>
            </span>
          </div>
        </div>
      </section>

      <section className="border-b border-gray-100 py-5">
        <div className="flex items-start gap-3">
          <MapPin
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-green-700"
          />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900">
              Customer drop-off
            </h3>
            <p className="mt-1 text-sm leading-5 text-gray-600">
              {request.customerAddress}
            </p>
          </div>
        </div>
      </section>

      <section className="pt-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
          <ShoppingBag size={17} aria-hidden="true" className="text-gray-500" />
          Order items
        </h3>
        <ul className="space-y-2 text-sm">
          {request.items.map((item) => (
            <li
              key={item.name}
              className="flex items-start justify-between gap-4 text-gray-600"
            >
              <span>
                {item.quantity} × {item.name}
              </span>
              <span className="shrink-0 font-medium text-gray-800">
                ₹{item.price}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm font-semibold text-gray-900">
            Order total
          </span>
          <span className="text-lg font-bold text-green-700">
            ₹{request.total}
          </span>
        </div>
      </section>
    </div>
  );
}
