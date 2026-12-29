"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getDashboardPath,
} from "@/services/auth.service";

export default function DeliveryAuthGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "authorized" | "error">(
    "checking"
  );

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

        setStatus("authorized");
      } catch (error: unknown) {
        if (!active) return;

        if (isAxiosError(error) && error.response?.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        setStatus("error");
      }
    };

    void verifyDeliveryAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (status === "authorized") {
    return children;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      {status === "error" ? (
        <div className="text-center">
          <p role="alert" className="text-sm text-red-700">
            Unable to verify delivery partner access. Please try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 text-sm font-semibold text-amber-800 hover:underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <p className="text-sm text-gray-600">
          Verifying delivery partner access...
        </p>
      )}
    </main>
  );
}
