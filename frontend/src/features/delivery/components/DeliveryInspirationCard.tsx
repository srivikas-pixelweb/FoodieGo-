import Link from "next/link";
import { ArrowRight, Bike } from "lucide-react";

const foodItems = ["🍔", "🍕", "🌮", "🍟", "🍩", "🍜", "🥗", "🧁"];

export function DeliveryInspirationCard() {
  return (
    <article className="delivery-inspiration-card relative mt-5 mb-5 min-h-[390px] overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-amber-50 px-5 pt-6 pb-40 shadow-sm sm:min-h-[270px] sm:px-8 sm:py-8">
      <div className="relative z-10 max-w-xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-orange-800 shadow-sm">
          <Bike size={15} aria-hidden="true" />
          Good things are on the move
        </span>
        <h2 className="mt-4 max-w-md text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Every delivery brings a little joy.
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-gray-600">
          Bring someone&apos;s favorite meal closer, one great trip at a time.
        </p>
        <Link
          href="/delivery/available-orders"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
        >
          Find your next delivery
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div
        aria-hidden="true"
        className="delivery-food-bloom absolute bottom-[-30px] right-[-18px] h-[220px] w-[220px] origin-bottom-right scale-[0.78] sm:bottom-auto sm:right-6 sm:top-1/2 sm:scale-100 sm:-translate-y-1/2"
      >
        <div className="delivery-food-petals absolute inset-0">
          {foodItems.map((food) => (
            <span
              key={food}
              className="delivery-food-petal rounded-full border border-orange-100 bg-white text-2xl shadow-md sm:text-3xl"
            >
              {food}
            </span>
          ))}
        </div>
        <span className="absolute left-1/2 top-1/2 z-10 flex h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-orange-100 p-2 shadow-lg">
          <img
            src="/images/foodiego-delivery-rider.png"
            alt=""
            className="h-full w-full object-contain"
          />
        </span>
      </div>
    </article>
  );
}
