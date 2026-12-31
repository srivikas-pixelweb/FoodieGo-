"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ClipboardList,
  LayoutDashboard,
  Store,
  Tags,
  Utensils,
} from "lucide-react";
import ManagerLogoutButton from "./ManagerLogoutButton";
import {
  getManagerRestaurant,
  type ManagerRestaurant,
} from "@/features/restaurant/services/manager.service";

const navigation = [
  { label: "Dashboard", href: "/owner/dashboard", icon: LayoutDashboard },
  { label: "Orders", href: "/owner/orders", icon: ClipboardList },
  { label: "Food Items", href: "/owner/foods", icon: Utensils },
  { label: "Categories", href: "/owner/categories", icon: Tags },
  { label: "Restaurant Profile", href: "/owner/profile", icon: Store },
];

export default function ManagerAppShell({
  children,
  restaurant: initialRestaurant,
}: {
  children: ReactNode;
  restaurant?: ManagerRestaurant;
}) {
  const pathname = usePathname();
  const [restaurant, setRestaurant] = useState<ManagerRestaurant | null>(
    initialRestaurant ?? null
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialRestaurant) {
      setRestaurant(initialRestaurant);
      return;
    }

    let active = true;
    getManagerRestaurant()
      .then((data) => {
        if (active) setRestaurant(data);
      })
      .catch(() => {
        if (active) setError("Could not load restaurant details.");
      });
    return () => {
      active = false;
    };
  }, [initialRestaurant]);

  return (
    <div className="customer-dashboard-background min-h-screen text-[#202124]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r border-gray-200 bg-white md:block">
        <Link
          href="/owner/dashboard"
          className="flex h-16 items-center gap-2.5 border-b border-gray-100 px-4"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#E85D00] bg-white p-1">
            <img
              src="/images/foodiego-delivery-rider.png"
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <span>
            <span className="block text-[15px] font-extrabold leading-tight">
              Foodie<span className="text-[#E85D00]">Go</span>
            </span>
            <span className="block text-[11px] text-gray-500">Restaurant Manager</span>
          </span>
        </Link>
        <nav className="space-y-1 px-3 py-4" aria-label="Manager navigation">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#fff0e8] text-[#9e3e00]"
                    : "text-gray-600 hover:bg-[#fff7f2] hover:text-[#9e3e00]"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 sm:px-6 md:ml-60">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-100 font-bold text-orange-800">
            {restaurant?.logo_url ? (
              <img
                src={restaurant.logo_url}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              restaurant?.name.slice(0, 1).toUpperCase() ?? <Store size={18} />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">
              {restaurant?.name ?? "Restaurant Manager"}
            </p>
            <p className="truncate text-xs text-gray-500">
              {restaurant?.address ?? (error || "Loading restaurant details...")}
            </p>
          </div>
        </div>
        <ManagerLogoutButton className="shrink-0" />
      </header>

      <div className="border-b border-gray-200 bg-white px-3 py-2 md:hidden">
        <nav
          aria-label="Manager navigation"
          className="flex gap-1 overflow-x-auto"
        >
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                  active
                    ? "bg-[#fff0e8] text-[#9e3e00]"
                    : "text-gray-600 hover:bg-[#fff7f2]"
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 md:ml-60 md:px-8">
        {children}
      </main>
    </div>
  );
}
