
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  ShoppingBag,
  UserCircle,
  X,
} from "lucide-react";
import {
  CART_UPDATED_EVENT,
  getCart,
} from "@/services/cart.service";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCustomer, setIsCustomer] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Check authentication after client component mounts
  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");
    let role: string | undefined;

    const updateCartCount = async () => {
      if (!token || role?.trim().toLowerCase() !== "customer") {
        setCartCount(0);
        return;
      }

      try {
        const items = await getCart();
        if (active) {
          setCartCount(
            items.reduce((total, item) => total + item.quantity, 0)
          );
        }
      } catch (error: unknown) {
        if (active) {
          console.error("Could not load cart count:", error);
        }
      }
    };

    if (storedUser) {
      try {
        role = (JSON.parse(storedUser) as { role?: string }).role;
      } catch (error: unknown) {
        console.error("Could not read the saved user role:", error);
      }
    }

    setIsAuthenticated(Boolean(token));
    setIsCustomer(role?.trim().toLowerCase() === "customer");
    setIsMounted(true);
    void updateCartCount();
    window.addEventListener(CART_UPDATED_EVENT, updateCartCount);

    return () => {
      active = false;
      window.removeEventListener(CART_UPDATED_EVENT, updateCartCount);
    };
  }, []);

  const isDashboardActive = pathname === "/dashboard";
  const isRestaurantsActive = pathname.startsWith("/restaurants");
  const isOrdersActive = pathname.startsWith("/orders");

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setIsAuthenticated(false);
    setMobileMenuOpen(false);
    setShowLogoutConfirm(false);

    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E5E2DF]">

      <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between gap-4">

        {/* Left - Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A04100] rounded-xl"
        >
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#E85D00] bg-white p-1">
            <img
              src="/images/foodiego-delivery-rider.png"
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <span className="navbar-brand-wordmark text-2xl font-bold tracking-tight text-[#222222]">
            Foodie<span className="text-[#E85D00]">Go</span>
          </span>
        </Link>

        {/* Center - Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {/* Home */}
          <Link
            href="/dashboard"
            aria-current={isDashboardActive ? "page" : undefined}
            className={`text-[14px] font-semibold py-1 transition-colors ${
              isDashboardActive
                ? "text-[#A04100] border-b-2 border-[#A04100]"
                : "text-[#5A5552] hover:text-[#222222]"
            }`}
          >
            Home
          </Link>

          {/* Restaurants */}
          <Link
            href="/restaurants"
            aria-current={isRestaurantsActive ? "page" : undefined}
            className={`text-[14px] font-semibold py-1 transition-colors ${
              isRestaurantsActive
                ? "text-[#A04100] border-b-2 border-[#A04100]"
                : "text-[#5A5552] hover:text-[#222222]"
            }`}
          >
            Restaurants
          </Link>

          {/* Orders */}
          <Link
            href="/orders"
            aria-current={isOrdersActive ? "page" : undefined}
            className={`text-[14px] font-semibold py-1 transition-colors ${
              isOrdersActive
                ? "text-[#A04100] border-b-2 border-[#A04100]"
                : "text-[#5A5552] hover:text-[#222222]"
            }`}
          >
            Orders
          </Link>
        </nav>

        {/* Right - Actions */}
        <div className="flex items-center gap-3">

          {isMounted && isAuthenticated && isCustomer && (
            <Link
              href="/cart"
              aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F2F0EE] text-[#222222] transition-colors hover:bg-[#EAE6E3]"
            >
              <ShoppingBag size={19} aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold leading-none text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Login */}
          {isMounted && !isAuthenticated && (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white border border-[#E5E2DF] text-[14px] font-semibold text-[#222222] hover:bg-[#F2F0EE] transition-colors"
            >
              Login / Register
            </Link>
          )}

          {/* Profile and Logout */}
          {isMounted && isAuthenticated && isCustomer && (
            <>
              <Link
                href="/profile"
                aria-label="Customer Profile"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFEDE6] text-[#561F00] hover:opacity-90 transition-opacity"
              >
                <UserCircle size={20} aria-hidden="true" />

                <span className="hidden md:inline text-[13px] font-semibold">
                  Profile
                </span>
              </Link>

              
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F2F0EE] text-[#222222] hover:bg-[#EAE6E3] transition-colors"
          >
            {mobileMenuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5E2DF] bg-white px-4 py-3">

          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1.5"
          >

            {/* Home */}
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2 rounded-xl text-[14px] font-semibold ${
                isDashboardActive
                  ? "bg-[#FFEDE6] text-[#561F00]"
                  : "text-[#5A5552] hover:bg-[#F2F0EE]"
              }`}
            >
              Home
            </Link>

            {/* Restaurants */}
            <Link
              href="/restaurants"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2 rounded-xl text-[14px] font-semibold ${
                isRestaurantsActive
                  ? "bg-[#FFEDE6] text-[#561F00]"
                  : "text-[#5A5552] hover:bg-[#F2F0EE]"
              }`}
            >
              Restaurants
            </Link>

            {/* Orders */}
            <Link
              href="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2 rounded-xl text-[14px] font-semibold ${
                isOrdersActive
                  ? "bg-[#FFEDE6] text-[#561F00]"
                  : "text-[#5A5552] hover:bg-[#F2F0EE]"
              }`}
            >
              Orders
            </Link>

            {/* Mobile Login */}
            {isMounted && !isAuthenticated && (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="sm:hidden px-3 py-2 rounded-xl text-[14px] font-semibold text-[#A04100] hover:bg-[#F2F0EE]"
              >
                Login
              </Link>
            )}

            {/* Mobile Profile */}
            {isMounted && isAuthenticated && isCustomer && (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl text-[14px] font-semibold text-[#5A5552] hover:bg-[#F2F0EE]"
                >
                  Profile
                </Link>

             
              </>
            )}

          </nav>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="logout-dialog-title"
              className="text-lg font-bold text-[#222222]"
            >
              Log out?
            </h2>

            <p className="mt-2 text-sm text-[#5A5552]">
              Are you sure you want to log out of your account?
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-lg border border-[#E5E2DF] px-4 py-2 text-sm font-semibold text-[#5A5552] hover:bg-[#F2F0EE]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-[#9E3E00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#873500]"
              >
                Log out
              </button>

            </div>
          </section>
        </div>
      )}

    </header>
  );
}