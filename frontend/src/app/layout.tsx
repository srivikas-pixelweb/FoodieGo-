import "./globals.css";
import type { Metadata } from "next";
import type { Viewport } from "next";
import BackLogoutPrompt from "@/components/common/BackLogoutPrompt";

export const metadata: Metadata = {
  title: "FoodieGo",
  description: "Order delicious food from your neighborhood restaurants.",
  icons: {
    icon: "/images/foodiego-delivery-rider.png",
    shortcut: "/images/foodiego-delivery-rider.png",
    apple: "/images/foodiego-delivery-rider.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#E85D00",
};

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