"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { Bike, PackageCheck } from "lucide-react";
import {
  getCurrentUser,
  getDashboardPath,
} from "@/services/auth.service";

export default function DeliveryDashboardPage() {
  const router = useRouter();
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const verifyDeliveryAccess = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const user = await getCurrentUser(token);

        if (!active) return;

        const role = user.role.trim().toLowerCase();
        if (role !== "delivery" && role !== "delivery_partner") {
          router.replace(getDashboardPath(role));
          return;
        }

        setIsAuthorized(true);
      } catch (error: unknown) {
        if (!active) return;

        if (isAxiosError(error) && error.response?.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        setAccessError("Unable to verify your account. Please try again.");
      } finally {
        if (active) setIsCheckingAccess(false);
      }
    };

    void verifyDeliveryAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (isCheckingAccess || !isAuthorized) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F8F7F6] px-4">
        <div className="text-center">
          {accessError ? (
            <>
              <p role="alert" className="text-sm text-red-700">
                {accessError}
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-semibold text-[#A04100] hover:underline"
              >
                Retry
              </button>
            </>
          ) : (
            <p className="text-sm text-[#78716C]">
              Verifying delivery account...
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#F8F7F6] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF6B00] text-[#222222]">
              <Bike size={24} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[#222222]">
                Delivery Dashboard
              </h1>
              <p className="mt-1 text-sm text-[#5A5552]">
                Manage your assigned deliveries.
              </p>
            </div>
          </div>
        </header>

        <section className="rounded-2xl border border-[#EAE6E3] bg-white p-8 text-center shadow-sm">
          <PackageCheck
            size={32}
            className="mx-auto text-[#A04100]"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-lg font-semibold text-[#222222]">
            No deliveries assigned yet
          </h2>
          <p className="mt-2 text-sm text-[#78716C]">
            New delivery assignments will appear here.
          </p>
        </section>
      </div>
    </main>
  );
}