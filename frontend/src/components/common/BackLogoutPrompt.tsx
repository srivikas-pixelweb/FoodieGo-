"use client";

import { useEffect } from "react";

const customerRoutes = ["/dashboard", "/restaurants", "/orders", "/profile"];

export default function BackLogoutPrompt() {
  useEffect(() => {
    const handleBackNavigation = () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      const pathname = window.location.pathname;
      const isCustomerRoute = customerRoutes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      );

      if (!token || !storedUser || !isCustomerRoute) {
        return;
      }

      let role: string | undefined;
      try {
        role = (JSON.parse(storedUser) as { role?: string }).role;
      } catch (error: unknown) {
        console.error("Could not read the saved user role:", error);
        return;
      }

      if (!role || role.trim().toLowerCase() === "customer") {
        return;
      }

      const shouldLogout = window.confirm(
        "You are going back to a customer page. Do you want to log out?"
      );

      if (shouldLogout) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.replace("/login");
      } else {
        window.history.forward();
      }
    };

    window.addEventListener("popstate", handleBackNavigation);
    return () => window.removeEventListener("popstate", handleBackNavigation);
  }, []);

  return null;
}
