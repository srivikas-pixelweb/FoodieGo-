
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

type MenuItem = {
  name: string;
  href: string;
  icon: string;
};

const menuItems: MenuItem[] = [
  { name: "Dashboard", href: "/admin/dashboard", icon: "▦" },
  { name: "Customers", href: "/admin/users", icon: "♟" },
  { name: "Restaurant Managers", href: "/admin/managers", icon: "♙" },
  { name: "Restaurants", href: "/admin/restaurants", icon: "▣" },
  { name: "Delivery Partners", href: "/admin/delivery-partners", icon: "♧" },
  { name: "Orders", href: "/admin/orders", icon: "▤" },
  { name: "Reports", href: "/admin/reports", icon: "▥" },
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
    <aside className="flex w-full min-w-0 flex-col border-b border-gray-100 bg-white px-3 py-3 md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r md:py-4">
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
            <h2 className="text-lg font-bold text-gray-900">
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

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-orange-100 text-orange-800"
                    : "text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                }`}
              >
                <span className="w-4 text-center text-base">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-700 md:mt-
          auto"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
