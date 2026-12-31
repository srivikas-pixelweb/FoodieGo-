"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getDashboardPath,
} from "@/services/auth.service";

export default function AdminAuthGuard({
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

    const verifyAdminAccess = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const user = await getCurrentUser(token);

        if (!active) return;

        if (user.role.trim().toLowerCase() !== "admin") {
          router.replace(getDashboardPath(user.role));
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

    void verifyAdminAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (status === "authorized") {
    return children;
  }

  return (
    <main className="customer-dashboard-background flex min-h-screen items-center justify-center px-4">
      {status === "error" ? (
        <div className="text-center">
          <p role="alert" className="text-sm text-red-700">
            Unable to verify admin access. Please try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 text-sm font-semibold text-orange-700 hover:underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <p className="text-sm text-gray-600">Verifying admin access...</p>
      )}
    </main>
  );
}
