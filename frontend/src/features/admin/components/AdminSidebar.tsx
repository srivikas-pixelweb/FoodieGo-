
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Store,
  Truck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type MenuItem = {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
};

const menuItems: MenuItem[] = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Customers", href: "/admin/users", icon: Users },
  { name: "Restaurant Managers", href: "/admin/managers", icon: UserRound },
  { name: "Restaurants", href: "/admin/restaurants", icon: Store },
  { name: "Delivery Partners", href: "/admin/delivery-partners", icon: Truck },
  { name: "Orders", href: "/admin/orders", icon: ClipboardList },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    router.replace("/");
  };

  return (
    <aside className="flex w-full min-w-0 flex-col border-b border-[#EEE7E1] bg-white px-3 py-3 md:min-h-screen md:w-64 md:shrink-0 md:sticky md:top-0 md:self-start md:border-b-0 md:border-r md:py-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 px-2">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#E85D00] bg-white p-1">
            <img
              src="/images/foodiego-delivery-rider.png"
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#222222]">
              Foodie<span className="text-[#E85D00]">Go</span>
            </h2>
            <p className="text-xs text-gray-500">Admin Portal</p>
          </div>
        </div>

        <button
          type="button"
          aria-label={isOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={isOpen}
          aria-controls="admin-navigation"
          onClick={() => setIsOpen((open) => !open)}
          className="rounded-lg p-2 text-gray-700 hover:bg-orange-50 md:hidden"
        >
          {isOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="admin-navigation"
        className={`${isOpen ? "flex" : "hidden"} flex-col gap-1 pt-3 md:flex md:flex-1 md:pt-8`}
      >
        <nav aria-label="Admin navigation" className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border border-[#F0D3C1] bg-[#FFF3EA] text-[#9E3E00] shadow-[0_4px_12px_rgba(158,62,0,0.06)]"
                    : "text-[#5A5552] hover:bg-[#FFF8F3] hover:text-[#9E3E00]"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-[#fff7f2] hover:text-[#9e3e00] md:mt-auto"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
