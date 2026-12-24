"use client";

import { useEffect, useState } from "react";
import LoginPrompt from "@/components/common/LoginPrompt";

export default function OrdersPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    setIsAuthenticated(Boolean(sessionStorage.getItem("token")));
  }, []);

  return (
    <main className="min-h-[60vh] bg-[#F8F7F6] px-4 py-10">
      <section className="mx-auto max-w-5xl space-y-5">
        <h1 className="text-2xl font-bold text-[#222222]">Your orders</h1>
        {isAuthenticated === false ? (
          <LoginPrompt message="Please log in first to view your orders." />
        ) : isAuthenticated ? (
          <div className="rounded-2xl border border-[#EAE6E3] bg-white p-8 text-center">
            <p className="mt-2 text-sm text-[#5A5552]">
              Your order history will appear here.
            </p>
          </div>
        ) : (
          <p className="text-sm text-[#78716C]">Checking your login...</p>
        )}
      </section>
    </main>
  );
}