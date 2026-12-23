import "./globals.css";
import BackLogoutPrompt from "@/components/common/BackLogoutPrompt";
import AuthSessionCleanup from "@/components/common/AuthSessionCleanup";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <BackLogoutPrompt />
        <AuthSessionCleanup />
        {children}
      </body>
    </html>
  );
}