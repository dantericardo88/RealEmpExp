import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Star, Phone, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  CateringQuoteForm,
  type CateringProduct,
} from "@/components/catering/CateringQuoteForm";

export const metadata: Metadata = {
  title: "Catering for Events & Corporate | Real Empanada Toronto",
  description:
    "Authentic Colombian empanada catering for corporate events, weddings, festivals, and office parties across Toronto and the GTA. Halal certified. Gluten-free. From $2.25/empanada. 48-hour notice.",
  keywords: [
    "empanada catering Toronto",
    "Colombian catering GTA",
    "corporate catering Toronto",
    "wedding catering empanadas",
    "halal catering Toronto",
    "gluten-free catering Toronto",
    "festival food catering",
    "event catering GTA",
    "bulk empanadas Toronto",
  ],
  alternates: { canonical: "https://realempanada.com/catering" },
};

const includes = [
  "Fresh-made day of event",
  "Mama's Signature Salsa (your heat choice)",
  "Halal certified",
  "Gluten-free corn masa",
  "Recyclable serving trays",
  "Dietary labeling for guests",
];

const testimonials = [
  {
    quote:
      "Real Empanada catered our office holiday party and it was a massive hit. Ordering 200 empanadas was seamless.",
    name: "Marcus T.",
    role: "Corporate Client",
  },
  {
    quote:
      "We had Real Empanada at our wedding and guests are still talking about it months later.",
    name: "Sofia R.",
    role: "Bride",
  },
  {
    quote:
      "The school fundraiser was our best yet. Everyone loved them and we sold out!",
    name: "Mrs. Chen",
    role: "School Coordinator",
  },
];

export default async function CateringPage() {
  const supabase = await createClient();

  // Detect login state so the success card can offer logged-in customers
  // a link to /dashboard/catering. Anonymous users still get the same
  // form — auth is not required to submit.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isLoggedIn = Boolean(user);

  // Same menu pipeline as /menu — show flavors that are on the currently
  // published menu_window. If no published window, render an empty list
  // and the form falls back to a "call us" message.
  const { data: menuWindow } = await supabase
    .from("menu_windows")
    .select("id")
    .eq("status", "published")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  let products: CateringProduct[] = [];
  if (menuWindow) {
    const { data: rows } = await supabase
      .from("menu_items")
      .select("is_sold_out, product:products(*)")
      .eq("menu_window_id", menuWindow.id)
      .order("display_order", { ascending: true });

    products = (rows ?? [])
      .filter((r) => r.product && !r.is_sold_out)
      .map((r) => {
        const p = r.product as unknown as {
          id: string;
          name: string;
          short_description: string | null;
          price_cents: number;
          image_url: string | null;
          is_vegetarian: boolean | null;
          is_vegan: boolean | null;
          is_kid_friendly: boolean | null;
        };
        return {
          id: p.id,
          name: p.name,
          description: p.short_description ?? "",
          price_cents: p.price_cents,
          image_url: p.image_url,
          is_vegetarian: p.is_vegetarian ?? false,
          is_vegan: p.is_vegan ?? false,
          is_kid_friendly: p.is_kid_friendly ?? false,
        };
      });
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
            Catering
          </p>
          <h1 className="mt-4 text-4xl font-bold text-warm-950 sm:text-5xl">
            Bring the Royal Feast to Your Event
          </h1>
          <p className="mt-5 text-lg text-brand-900">
            Pick your flavors, tell us about your event, and Richard will send
            you a custom quote within 24 hours. Minimum 50 empanadas, 48-hour
            notice.
          </p>
          <p className="mt-3 text-sm text-brand-200">
            Starter (50–99): $2.50/ea · Royal (100+): $2.25/ea · all-in pricing
          </p>
        </div>
      </section>

      {/* The form — the meat of the page */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CateringQuoteForm products={products} isLoggedIn={isLoggedIn} />
        </div>
      </section>

      {/* What's included — social proof, trimmed from the old design */}
      <section className="bg-warm-100 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-warm-900">
            Every catering order includes
          </h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {includes.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-xl bg-warm-50 px-5 py-3"
              >
                <Check className="h-4 w-4 shrink-0 text-brand-500" />
                <span className="text-sm text-warm-700">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-warm-900">
            What our catering clients say
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.name}>
                <CardContent className="p-6">
                  <div className="flex gap-0.5 text-brand-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-warm-600">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-warm-200 pt-4">
                    <p className="text-sm font-semibold text-warm-900">{t.name}</p>
                    <p className="text-xs text-warm-500">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom contact strip */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-12">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-warm-950">
            Prefer to talk it through?
          </h2>
          <div className="mt-4 flex flex-col items-center gap-2 text-brand-900 sm:flex-row sm:justify-center sm:gap-6">
            <a
              href="tel:4165754421"
              className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-warm-950"
            >
              <Phone className="h-4 w-4" />
              (416) 575-4421
            </a>
            <a
              href="mailto:richard.porras@realempanada.com"
              className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-warm-950"
            >
              <Mail className="h-4 w-4" />
              richard.porras@realempanada.com
            </a>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://realempanada.com" },
              { "@type": "ListItem", position: 2, name: "Catering", item: "https://realempanada.com/catering" },
            ],
          }),
        }}
      />
    </div>
  );
}
