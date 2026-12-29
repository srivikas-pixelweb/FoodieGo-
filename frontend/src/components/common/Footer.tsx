import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-[#E5E2DF]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="flex flex-col gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#E85D00] bg-white p-1">
              <img
                src="/images/foodiego-delivery-rider.png"
                alt=""
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-[22px] font-bold tracking-tight text-[#222222]">
              Foodie<span className="text-[#E85D00]">Go</span>
            </span>
          </Link>
          <p className="text-[13px] leading-5 text-[#5A5552] max-w-[260px]">
            Connecting hungry neighborhoods with local kitchens and reliable
            delivery partners every day.
          </p>
        </div>

        {/* Customer */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-[#222222] mb-1">
            Customer
          </h3>
          <Link
            href="/restaurants"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors w-fit"
          >
            Browse Restaurants
          </Link>
          <Link
            href="/orders"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors w-fit"
          >
            Track My Order
          </Link>
          <Link
            href="/profile"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors w-fit"
          >
            Saved Addresses
          </Link>
        </div>

        {/* Portals */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-[#222222] mb-1">
            Portals
          </h3>
          <Link
            href="/delivery"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors w-fit"
          >
            Delivery Partner Portal
          </Link>
          <Link
            href="/partner"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors w-fit"
          >
            Partner with FoodieGo
          </Link>
        </div>

        {/* Contact */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-[#222222] mb-1">
            Contact
          </h3>
          <a
            href="mailto:support@foodiego.com"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors w-fit"
          >
            support@foodiego.com
          </a>
          <a
            href="tel:+18005550199"
            className="text-[13px] text-[#5A5552] hover:text-[#222222] transition-colors tabular-nums w-fit"
          >
            +1 (800) 555-0199
          </a>
          <p className="text-[13px] text-[#5A5552]">
            742 Market St, San Francisco, CA
          </p>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#E5E2DF]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#5A5552]">
          <span>© 2026 FoodieGo Inc. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="hover:text-[#222222] transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-[#222222] transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
