import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Real Empanada — Authentic Colombian Empanadas Delivered Fresh",
    template: "%s | Real Empanada",
  },
  description:
    "We help busy food lovers skip the cooking without skipping the quality. Authentic Colombian empanadas — gluten-free, halal, hand-crafted with three generations of family recipes — delivered fresh to your door.",
  keywords: [
    "empanadas",
    "Colombian empanadas",
    "empanada delivery",
    "empanada subscription",
    "gluten-free empanadas",
    "halal empanadas",
    "Toronto empanadas",
    "GTA food delivery",
    "meal subscription",
    "Real Empanada",
  ],
  openGraph: {
    title: "Real Empanada — Authentic Colombian Empanadas Delivered Fresh",
    description:
      "Hand-crafted with three generations of family recipes. Gluten-free. Halal certified. Delivered fresh to your door across the GTA.",
    siteName: "Real Empanada",
    locale: "en_CA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Real Empanada — Authentic Colombian Empanadas Delivered Fresh",
    description:
      "Hand-crafted with three generations of family recipes. Gluten-free. Halal. Delivered fresh.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
