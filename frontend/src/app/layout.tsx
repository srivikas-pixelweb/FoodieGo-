import "./globals.css";
import AuthSessionCleanup from "@/components/common/AuthSessionCleanup";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthSessionCleanup />
        {children}
      </body>
    </html>
  );
}