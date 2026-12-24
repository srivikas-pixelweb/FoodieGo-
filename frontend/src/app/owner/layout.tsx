import ManagerAuthGuard from "@/features/restaurant/components/ManagerAuthGuard";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ManagerAuthGuard>{children}</ManagerAuthGuard>;
}
