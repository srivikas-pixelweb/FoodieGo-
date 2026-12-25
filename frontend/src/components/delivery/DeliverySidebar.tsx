"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CircleHelp,
  ClipboardList,
  LogOut,
  Menu,
  Package,
  PackageSearch,
  UserRound,
  X,
} from "lucide-react";

const menuItems = [
  { name: "My Deliveries", href: "/delivery/dashboard", icon: ClipboardList },
   { name: "new deliveries", href: "/delivery/new-deliveries", icon: Package },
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
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const handleLogout = () => {
<<<<<<< HEAD
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/");
=======
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    router.replace("/login");
>>>>>>> main
  };

  return (
    <aside className="flex w-full min-w-0 flex-col border-b border-gray-200 bg-white px-3 py-3 md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r md:py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 px-2">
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

        <button
          type="button"
          aria-label={isOpen ? "Close delivery menu" : "Open delivery menu"}
          aria-expanded={isOpen}
          aria-controls="delivery-navigation"
          onClick={() => setIsOpen((open) => !open)}
          className="rounded-lg p-2 text-gray-700 hover:bg-amber-50 md:hidden"
        >
          {isOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="delivery-navigation"
        className={`${isOpen ? "flex" : "hidden"} flex-col gap-1 pt-3 md:flex md:flex-1 md:pt-8`}
      >
        <nav aria-label="Delivery navigation" className="flex flex-col gap-1">
          {menuItems.map(({ name, href, icon: Icon }) => {
            const isActive = pathname === href;

            return (
              <Link
                key={name}
                href={href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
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
          className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-amber-50 hover:text-amber-800"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
