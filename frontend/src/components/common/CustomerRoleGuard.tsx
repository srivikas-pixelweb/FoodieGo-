"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getDashboardPath,
} from "@/services/auth.service";

export default function CustomerRoleGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "allowed" | "error">(
    "checking"
  );

  useEffect(() => {
    let active = true;

    const verifyCustomerAccess = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setStatus("allowed");
        return;
      }

      try {
        const user = await getCurrentUser(token);

        if (!active) return;

        if (user.role.trim().toLowerCase() !== "customer") {
          router.replace(getDashboardPath(user.role));
          return;
        }

        setStatus("allowed");
      } catch (error: unknown) {
        if (!active) return;

        if (isAxiosError(error) && error.response?.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          setStatus("allowed");
          return;
        }

        setStatus("error");
      }
    };

    void verifyCustomerAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (status === "allowed") {
    return children;
  }

  if (status === "checking") {
    return (
      <main
        className="foodiego-route-loading flex min-h-screen items-center justify-center"
        role="status"
        aria-live="polite"
        aria-label="Checking your account"
      >
        <div className="foodiego-route-loader" aria-hidden="true" />
      </main>
    );
  }

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#F8F7F6] px-4">
      <div className="text-center">
        <p role="alert" className="text-sm text-red-700">
          Unable to verify your account. Please try again.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 text-sm font-semibold text-[#A04100] hover:underline"
        >
          Retry
        </button>
      </div>
    </main>
  );
}
