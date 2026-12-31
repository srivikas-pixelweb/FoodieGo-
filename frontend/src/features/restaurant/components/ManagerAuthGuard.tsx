"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/services/auth.service";

export default function ManagerAuthGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const user = await getCurrentUser(token);
        if (!active) return;
        const role = user.role.trim().toLowerCase();
        if (role !== "restaurant_manager" && role !== "restaurant_owner") {
          router.replace("/dashboard");
          return;
        }
        setAuthorized(true);
      } catch (error: unknown) {
        if (!active) return;
        if (isAxiosError(error) && error.response?.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          router.replace("/login");
          return;
        }
        setFailed(true);
      }
    };

    void verify();
    return () => {
      active = false;
    };
  }, [router]);

  if (authorized) return children;
  return (
    <main className="customer-dashboard-background flex min-h-screen items-center justify-center px-4">
      {failed ? (
        <div className="text-center">
          <p role="alert" className="text-sm text-red-700">
            Could not verify restaurant manager access.
          </p>
          <button
            type="button"
            className="mt-3 text-sm font-semibold text-orange-800 hover:underline"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : (
        <p className="text-sm text-gray-600">Verifying manager access...</p>
      )}
    </main>
  );
}
