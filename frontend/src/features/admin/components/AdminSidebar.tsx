
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type MenuItem = {
  name: string;
  href: string;
  icon: string;
};

const menuItems: MenuItem[] = [
  { name: "Dashboard", href: "/admin/dashboard", icon: "▦" },
  { name: "Users", href: "/admin/users", icon: "♟" },
  { name: "Restaurant Managers", href: "/admin/managers", icon: "♙" },
  { name: "Restaurants", href: "/admin/restaurants", icon: "▣" },
  { name: "Delivery Partners", href: "/admin/delivery-partners", icon: "♧" },
  { name: "Orders", href: "/admin/orders", icon: "▤" },
  { name: "Reports", href: "/admin/reports", icon: "▥" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-60 flex-col border-r border-gray-100 bg-white px-3 py-4">

      {/* Logo Section */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-xl">
          🍔
        </div>

        <div>
          <h2 className="text-base font-bold text-gray-900">
            FoodieGo
          </h2>
          <p className="text-xs text-gray-500">
            Admin Portal
          </p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex flex-col gap-1">

        {menuItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors
                ${
                  isActive
                    ? "bg-orange-100 text-orange-800"
                    : "text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                }`}
            >
              <span className="w-4 text-center text-base">
                {item.icon}
              </span>

              <span>{item.name}</span>
            </Link>
          );
        })}

      </nav>
    </aside>
  );
}
