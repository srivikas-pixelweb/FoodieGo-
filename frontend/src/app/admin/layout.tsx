
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import AdminAuthGuard from "@/features/admin/components/AdminAuthGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthGuard>
      <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
        <AdminSidebar />

        <main className="min-w-0 flex-1 p-3 sm:p-4 lg:p-6">{children}</main>
      </div>
    </AdminAuthGuard>
  );
}
