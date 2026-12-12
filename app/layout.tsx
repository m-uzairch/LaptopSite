import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { StoreShell } from "@/components/layout/StoreShell";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DeskCraft PK — Laptop Accessories & Desk Setup Gear",
    template: "%s | DeskCraft PK",
  },
  description:
    "Modern laptop stands, USB-C hubs, mechanical keyboards, 100W GaN chargers, and desk mats built for creators, developers, and gamers across Pakistan with Cash on Delivery.",
  openGraph: {
    title: "DeskCraft PK — Gear that keeps up with you.",
    description:
      "Shop ergonomic laptop stands, 100W GaN chargers, USB-C docks, and mechanical keyboards across Pakistan.",
    type: "website",
    locale: "en_PK",
    siteName: "DeskCraft PK",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground font-sans">
        <StoreShell>{children}</StoreShell>
      </body>
    </html>
  );
}
