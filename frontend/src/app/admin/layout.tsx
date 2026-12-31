
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import AdminAuthGuard from "@/features/admin/components/AdminAuthGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthGuard>
      <div className="customer-dashboard-background flex min-h-screen flex-col md:flex-row">
        <AdminSidebar />

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </AdminAuthGuard>
  );
}
