"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CircleHelp,
  ClipboardList,
  LogOut,
  PackageSearch,
  UserRound,
} from "lucide-react";

const menuItems = [
  { name: "My Deliveries", href: "/delivery/dashboard", icon: ClipboardList },
  {
    name: "Available Orders",
    href: "/delivery/available-orders",
    icon: PackageSearch,
  },
  { name: "My Profile", href: "/delivery/profile", icon: UserRound },
  { name: "Help & Support", href: "/delivery/support", icon: CircleHelp },
];

export default function DeliverySidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    router.replace("/login");
  };

  return (
    <aside className="flex flex-col border-b border-gray-200 bg-white px-3 py-4 md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="mb-5 flex items-center gap-3 px-2 md:mb-8">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-xl"
          aria-hidden="true"
        >
          🍔
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">FoodieGo</h2>
          <p className="text-xs text-gray-500">Delivery Partner</p>
        </div>
      </div>

      <nav
        aria-label="Delivery navigation"
        className="flex gap-1 overflow-x-auto md:flex-col"
      >
        {menuItems.map(({ name, href, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={name}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-amber-100 text-amber-900"
                  : "text-gray-700 hover:bg-amber-50 hover:text-amber-800"
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{name}</span>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-1 flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-amber-50 hover:text-amber-800 md:mt-auto"
      >
        <LogOut size={18} aria-hidden="true" />
        <span>Logout</span>
      </button>
    </aside>
  );
}
