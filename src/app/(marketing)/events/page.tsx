import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "fs";
import { resolve } from "path";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Phone, Mail, ChefHat } from "lucide-react";

export const metadata: Metadata = {
  title: "Find Us — Events & Farmer's Markets | Real Empanada",
  description:
    "Catch Real Empanada at farmer's markets and events across Toronto and the GTA. Saturday, Sunday, and weekday markets — full schedule.",
  keywords: [
    "farmers market Toronto",
    "GTA food market",
    "Junction Farmers Market Toronto",
    "Dorval Crossing market Oakville",
    "Real Empanada market schedule",
    "empanada food stand event Toronto",
    "GTA food events",
  ],
  alternates: { canonical: "https://realempanada.com/events" },
};

/* ─── Types + CSV parser ──────────────────────────────────────
 * Events are owner-edited a few times a year (seasonal markets,
 * one-off festivals). Reading scripts/events.csv directly at render
 * time avoids a DB layer for what's essentially marketing copy —
 * edit the CSV, push to git, deploy. No loader script, no migration. */

type EventRow = {
  name: string;
  schedule: string;
  location: string;
  description: string;
  is_active: boolean;
  display_order: number;
};

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQ = !inQ;
      }
    } else if (ch === "," && !inQ) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function parseCsv(content: string): EventRow[] {
  const lines: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === '"') {
      inQ = !inQ;
      cur += ch;
    } else if (ch === "\n" && !inQ) {
      lines.push(cur);
      cur = "";
    } else if (ch === "\r" && !inQ) {
      // skip
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) lines.push(cur);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.trim());
  const rows: EventRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitCsvLine(lines[i]);
    if (values.length === 0 || (values.length === 1 && !values[0])) continue;
    const r: Record<string, string> = {};
    headers.forEach((h, idx) => {
      r[h] = (values[idx] ?? "").trim();
    });
    rows.push({
      name: r.name ?? "",
      schedule: r.schedule ?? "",
      location: r.location ?? "",
      description: r.description ?? "",
      is_active: (r.is_active ?? "").toLowerCase() === "true",
      display_order: parseInt(r.display_order ?? "0", 10) || 0,
    });
  }
  return rows;
}

/**
 * Turn a `location` string into a clickable Google Maps link.
 *
 *   * If the field contains a URL (typical: a maps.app.goo.gl short
 *     link the owner pasted in alongside the address), use that URL
 *     verbatim and strip it from the display text.
 *   * Otherwise, fall back to a Google Maps search of the full address.
 *
 * Either way, every event gets a working map link without requiring
 * a separate map_url column in the CSV.
 */
function locationLink(location: string): { display: string; href: string } {
  const urlMatch = location.match(/(https?:\/\/\S+)/);
  if (urlMatch) {
    const display = location
      .replace(urlMatch[0], "")
      .trim()
      .replace(/[ ,]+$/, "");
    return { display: display || location, href: urlMatch[1] };
  }
  return {
    display: location,
    href: `https://maps.google.com/?q=${encodeURIComponent(location)}`,
  };
}

function loadEvents(): EventRow[] {
  try {
    const csvPath = resolve(process.cwd(), "scripts/events.csv");
    const content = readFileSync(csvPath, "utf-8");
    return parseCsv(content)
      .filter((e) => e.is_active && e.name)
      .sort(
        (a, b) =>
          a.display_order - b.display_order || a.name.localeCompare(b.name)
      );
  } catch (err) {
    console.error("[events] Failed to read events.csv:", err);
    return [];
  }
}

export default function EventsPage() {
  const events = loadEvents();

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
            Find Us
          </p>
          <h1 className="mt-4 text-4xl font-bold text-warm-950 sm:text-5xl">
            Catch us at farmer&apos;s markets and events
          </h1>
          <p className="mt-5 text-lg text-brand-900">
            We&apos;re at markets across Toronto and the GTA. Stop by for a
            fresh empanada and meet the team behind Real Empanada.
          </p>
        </div>
      </section>

      {/* Events list */}
      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {events.length === 0 ? (
            <Card>
              <CardContent className="space-y-3 py-12 text-center">
                <p className="text-warm-700">
                  No upcoming events on the schedule right now.
                </p>
                <p className="text-sm text-warm-500">
                  Want to host us at your event?{" "}
                  <Link
                    href="/catering"
                    className="font-semibold text-brand-600 hover:underline"
                  >
                    Get a catering quote →
                  </Link>
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {events.map((event, i) => (
                <Card key={i} className="transition-shadow hover:shadow-md">
                  <CardContent className="space-y-3 p-6">
                    <h2 className="text-xl font-bold text-warm-900">
                      {event.name}
                    </h2>
                    {event.schedule && (
                      <div className="flex items-start gap-2 text-sm text-warm-700">
                        <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                        <span>{event.schedule}</span>
                      </div>
                    )}
                    {event.location && (() => {
                      const loc = locationLink(event.location);
                      return (
                        <a
                          href={loc.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-2 text-sm text-warm-700 hover:text-brand-600 hover:underline"
                        >
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                          <span>{loc.display}</span>
                        </a>
                      );
                    })()}
                    {event.description && (
                      <p className="border-t border-warm-100 pt-3 text-sm leading-relaxed text-warm-600">
                        {event.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Catering CTA */}
      <section className="bg-warm-100 py-12">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <ChefHat className="mx-auto h-10 w-10 text-brand-500" />
          <h2 className="mt-3 text-2xl font-bold text-warm-900">
            Hosting your own event?
          </h2>
          <p className="mt-3 text-warm-600">
            Bring Real Empanada to your wedding, festival, or office party.
            Catering starts at 50 empanadas.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/catering">
              <Button size="lg">Request a catering quote</Button>
            </Link>
            <a
              href="tel:4165754421"
              className="inline-flex items-center gap-2 font-semibold text-brand-600 hover:underline"
            >
              <Phone className="h-4 w-4" />
              (416) 575-4421
            </a>
          </div>
        </div>
      </section>

      {/* Bottom contact */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-10">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-xl font-bold text-warm-950">
            Want us at a market we don&apos;t list?
          </h2>
          <p className="mt-2 text-brand-900">Let us know — we&apos;re always looking for new spots.</p>
          <a
            href="mailto:richard.porras@realempanada.com"
            className="mt-4 inline-flex items-center gap-2 font-semibold text-warm-950 hover:underline"
          >
            <Mail className="h-4 w-4" />
            richard.porras@realempanada.com
          </a>
        </div>
      </section>
    </div>
  );
}
