import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FoodieGo",
  description: "Order food from restaurants near you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
