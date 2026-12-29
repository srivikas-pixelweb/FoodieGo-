
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F8F8F8] text-[#222222] flex flex-col justify-between">

      {/* Common Header */}
      <header className="w-full px-6 md:px-10 h-16 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#E85D00] bg-white p-1">
            <img
              src="/images/foodiego-delivery-rider.png"
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-[21px] font-bold tracking-tight text-[#222222]">
            Foodie<span className="text-[#E85D00]">Go</span>
          </span>
        </Link>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5A5552] hover:text-[#222222] transition-colors"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Login / Register Page */}
      {children}

      {/* Common Footer */}
      <footer className="py-5 px-4 text-center text-[12px] text-[#78716C]">
        © 2026 FoodieGo Inc. All rights reserved.
      </footer>

    </div>
  );
}
