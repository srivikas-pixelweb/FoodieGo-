import { ArrowRight, MapPin, Store } from "lucide-react";

export function DeliveryRoutePreview() {
  return (
    <div
      role="img"
      aria-label="Illustrated route from the restaurant to the customer"
      className="relative min-h-64 overflow-hidden rounded-xl border border-gray-200 bg-[#eef2e8] sm:min-h-72 lg:min-h-full"
    >
      <div aria-hidden="true" className="absolute inset-0 opacity-80">
        <div className="absolute -left-8 top-10 h-5 w-[120%] rotate-[24deg] bg-white" />
        <div className="absolute -left-8 top-1/2 h-4 w-[120%] -rotate-[18deg] bg-white" />
        <div className="absolute -left-8 bottom-10 h-5 w-[120%] rotate-[8deg] bg-white" />
        <div className="absolute left-[22%] -top-8 h-[120%] w-4 rotate-[15deg] bg-white" />
        <div className="absolute right-[25%] -top-8 h-[120%] w-5 -rotate-[22deg] bg-white" />
        <div className="absolute left-[7%] top-[15%] h-14 w-20 rounded-xl bg-green-200/80" />
        <div className="absolute bottom-[12%] right-[7%] h-16 w-24 rounded-xl bg-green-200/80" />
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 500 350"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M 75 250 L 145 220 L 205 245 L 255 170 L 335 190 L 380 100 L 435 75"
          fill="none"
          stroke="#16834a"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 0"
        />
      </svg>

      <div className="absolute left-[10%] top-[60%] flex -translate-y-1/2 flex-col items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-600 shadow-md ring-4 ring-white/60">
          <Store size={19} aria-hidden="true" />
        </span>
        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
          Restaurant
        </span>
      </div>

      <div className="absolute right-[9%] top-[20%] flex flex-col items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 text-white shadow-md ring-4 ring-white/60">
          <MapPin size={19} aria-hidden="true" />
        </span>
        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
          Customer
        </span>
      </div>

      <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-gray-700 shadow-sm">
        <span>Pickup</span>
        <ArrowRight size={14} aria-hidden="true" className="text-green-700" />
        <span>Drop-off</span>
      </div>
    </div>
  );
}
