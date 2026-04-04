import type { Metadata } from "next";
import { Lato, Playfair_Display } from "next/font/google";
import "./globals.css";

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Real Empanada — Authentic Colombian Empanadas | Toronto",
    template: "%s | Real Empanada",
  },
  description:
    "Three generations of family recipes. Dine in at our Woodbridge kitchen, order via UberEats & DoorDash, book catering, or subscribe for fresh weekly boxes. Gluten-free. Halal. Made fresh daily.",
  keywords: [
    "empanadas toronto",
    "Colombian empanadas",
    "empanada delivery GTA",
    "gluten-free empanadas",
    "halal empanadas",
    "Real Empanada",
    "Woodbridge empanadas",
    "empanada catering",
  ],
  openGraph: {
    title: "Real Empanada — Eat Good · Live Royal",
    description:
      "Authentic Colombian empanadas. Hand-crafted fresh daily. Three generations of family recipe. Dine in, delivery, catering, or subscription.",
    siteName: "Real Empanada",
    locale: "en_CA",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lato.variable} ${playfair.variable}`}>
      <body
        className="min-h-screen antialiased"
        style={{
          fontFamily: "var(--font-lato, Lato, ui-sans-serif, system-ui, sans-serif)",
        }}
      >
        {children}
      </body>
    </html>
  );
}
