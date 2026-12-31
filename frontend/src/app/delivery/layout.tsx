"use client";

import { usePathname } from "next/navigation";
import DeliverySidebar from "@/components/delivery/DeliverySidebar";
import DeliveryAuthGuard from "@/features/delivery/components/DeliveryAuthGuard";

export default function DeliveryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isDashboard = pathname === "/delivery/dashboard";

  return (
    <DeliveryAuthGuard>
      <div
        className={`min-h-screen ${
          isDashboard ? "customer-dashboard-background" : "bg-[#f8f8f8]"
        } md:flex`}
      >
        <DeliverySidebar />
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </DeliveryAuthGuard>
  );
}
