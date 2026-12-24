import DeliverySidebar from "@/components/delivery/DeliverySidebar";
import DeliveryAuthGuard from "@/features/delivery/components/DeliveryAuthGuard";

export default function DeliveryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <DeliveryAuthGuard>
      <div className="min-h-screen bg-[#f8f8f8] md:flex">
        <DeliverySidebar />
        <main className="min-w-0 flex-1 p-3 sm:p-4 lg:p-6">{children}</main>
      </div>
    </DeliveryAuthGuard>
  );
}
