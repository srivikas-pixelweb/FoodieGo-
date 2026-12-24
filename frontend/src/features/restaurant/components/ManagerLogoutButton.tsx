"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function ManagerLogoutButton({
  className = "",
}: {
  className?: string;
}) {
  const router = useRouter();

  const signOut = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    router.replace("/login");
  };

  return (
    <button
      type="button"
      onClick={signOut}
      className={`inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 ${className}`}
    >
      <LogOut size={14} aria-hidden="true" />
      Sign Out
    </button>
  );
}
