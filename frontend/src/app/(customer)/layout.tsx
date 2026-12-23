import Footer from "@/components/common/Footer";
import Navbar from "@/components/common/Navbar";
import CustomerRoleGuard from "@/components/common/CustomerRoleGuard";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerRoleGuard>
      <>
        <Navbar />

        <main>
          {children}
        </main>
        <Footer />
      </>
    </CustomerRoleGuard>
  );
}