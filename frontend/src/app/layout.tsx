import "./globals.css";
import BackLogoutPrompt from "@/components/common/BackLogoutPrompt";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <BackLogoutPrompt />
        {children}
      </body>
    </html>
  );
}