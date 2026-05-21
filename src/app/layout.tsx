import type { Metadata } from "next";
import { Lato, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CheckoutDisabledBanner } from "@/components/marketing/checkout-disabled-banner";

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
  metadataBase: new URL("https://realempanada.com"),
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
    "gluten-free empanadas Toronto",
    "gluten free Colombian food GTA",
    "gluten free Latin food delivery",
    "halal empanadas Toronto",
    "halal Colombian food",
    "halal catering Toronto",
    "halal Latin food GTA",
    "empanada catering Toronto",
    "Colombian catering GTA",
    "corporate catering Toronto",
    "wedding catering empanadas",
    "festival food catering Toronto",
    "wholesale empanadas restaurant Toronto",
    "bulk empanadas food service GTA",
    "empanada supplier Toronto",
    "authentic Colombian empanadas Toronto",
    "Colombian food Toronto",
    "Colombian restaurant GTA",
    "farmers market Toronto GTA",
    "meal subscription Toronto",
    "empanada subscription GTA",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Real Empanada — Eat Good · Live Royal",
    description:
      "Authentic Colombian empanadas. Hand-crafted fresh daily. Three generations of family recipe. Dine in, delivery, catering, or subscription.",
    siteName: "Real Empanada",
    locale: "en_CA",
    type: "website",
    url: "https://realempanada.com",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Real Empanada — Authentic Colombian Empanadas | Woodbridge, Toronto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Real Empanada — Eat Good · Live Royal",
    description:
      "Authentic Colombian empanadas. Gluten-free. Halal. Made fresh daily in Woodbridge, ON. Dine in, delivery, catering, or subscription.",
    images: ["/og-image.jpg"],
  },
  robots: { index: true, follow: true },
};

const restaurantSchema = {
  "@context": "https://schema.org",
  "@type": ["Restaurant", "FoodEstablishment", "LocalBusiness"],
  "@id": "https://realempanada.com/#restaurant",
  name: "Real Empanada",
  alternateName: "Real Empanada Co.",
  description:
    "Three generations of authentic Colombian empanada recipes. Gluten-free, halal certified, made fresh daily. Dine in, delivery, catering, and weekly subscription boxes serving Toronto and the GTA.",
  url: "https://realempanada.com",
  telephone: "+14165754421",
  email: "richard.porras@realempanada.com",
  foundingDate: "2019",
  founder: { "@type": "Person", name: "Richard Porras" },
  servesCuisine: ["Colombian", "Latin American", "Empanadas"],
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: "4190 Steeles Ave West, Unit B9",
    addressLocality: "Woodbridge",
    addressRegion: "ON",
    postalCode: "L4L 3S8",
    addressCountry: "CA",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 43.7735,
    longitude: -79.5568,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "11:00",
      closes: "19:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "11:00",
      closes: "18:00",
    },
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.7",
    reviewCount: "180",
    bestRating: "5",
    worstRating: "1",
  },
  hasMenu: "https://realempanada.com/menu",
  sameAs: [
    "https://www.instagram.com/realempanadaco/",
    "https://www.ubereats.com/ca/store/real-empanada",
    "https://www.skipthedishes.com/real-empanada",
    "https://www.doordash.com/store/real-empanada",
  ],
  areaServed: [
    { "@type": "City", name: "Toronto" },
    { "@type": "City", name: "Mississauga" },
    { "@type": "City", name: "Brampton" },
    { "@type": "City", name: "Woodbridge" },
    { "@type": "City", name: "Scarborough" },
    { "@type": "City", name: "North York" },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
        />
        <CheckoutDisabledBanner />
        {children}
      </body>
    </html>
  );
}
