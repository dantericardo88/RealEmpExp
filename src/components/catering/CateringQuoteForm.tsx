"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Minus,
  Loader2,
  CheckCircle2,
  Leaf,
  Baby,
  Phone,
} from "lucide-react";
import { createCateringLead } from "@/app/actions/catering";
import {
  CATERING_MIN_QUANTITY,
  tierCentsPerEmpanada,
} from "@/lib/limits";
import { validatePhone } from "@/lib/phone";

export type CateringProduct = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_kid_friendly: boolean;
};

export function CateringQuoteForm({
  products,
  isLoggedIn = false,
}: {
  products: CateringProduct[];
  isLoggedIn?: boolean;
}) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [occasion, setOccasion] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{
    name: string;
    email: string;
    phone: string;
    quoteNumber: string;
    leadId: string;
    totalQty: number;
    estimateCents: number;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalQty = useMemo(
    () => Object.values(cart).reduce((s, q) => s + q, 0),
    [cart]
  );
  const tierCents = tierCentsPerEmpanada(Math.max(totalQty, CATERING_MIN_QUANTITY));
  const estimateCents = totalQty * tierCents;
  const minNotMet = totalQty < CATERING_MIN_QUANTITY;

  // Live email + phone validation. Errors only surface after the field
  // has been touched (blurred at least once) so the form doesn't yell
  // at users while they're still typing.
  const [emailTouched, setEmailTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneCheck = validatePhone(phone);
  const emailError = emailTouched && email.trim() && !emailValid ? "Please enter a valid email" : "";
  const phoneError =
    phoneTouched && phone.trim() && !phoneCheck.valid ? phoneCheck.reason : "";

  const contactReady =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    emailValid &&
    phone.trim().length > 0 &&
    phoneCheck.valid;
  const canSubmit = !minNotMet && contactReady && !isPending;

  function add(id: string) {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  }
  function remove(id: string) {
    setCart((c) => {
      const next = { ...c };
      const q = (next[id] ?? 0) - 1;
      if (q <= 0) delete next[id];
      else next[id] = q;
      return next;
    });
  }
  function setQty(id: string, qty: number) {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }

  function submit() {
    setError("");
    if (!canSubmit) return;
    const items = Object.entries(cart)
      .filter(([, q]) => q > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));

    startTransition(async () => {
      const result = await createCateringLead({
        customerName: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        items,
        eventDate: eventDate || null,
        location: location.trim() || null,
        occasion: occasion || null,
        dietaryNotes: dietaryNotes.trim() || null,
        message: message.trim() || null,
      });
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      if ("success" in result && result.success && result.leadId) {
        setSuccess({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          quoteNumber: result.leadId.slice(0, 8).toUpperCase(),
          leadId: result.leadId,
          totalQty: result.totalQuantity ?? totalQty,
          estimateCents: result.estimateCents ?? estimateCents,
        });
      }
    });
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-warm-200 bg-warm-50 p-10 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/15 text-brand-500">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-3xl font-bold text-warm-900">
          Thanks, {success.name.split(" ")[0]}!
        </h2>
        <p className="mt-3 text-warm-600">
          We&apos;ve got your catering request. Here&apos;s what happens next:
        </p>
        <ol className="mx-auto mt-5 max-w-md space-y-2 text-left text-sm text-warm-600">
          <li className="flex gap-3">
            <span className="font-bold text-brand-500">1.</span>
            <span>
              Richard or Luis will <strong className="text-warm-900">call you</strong> at{" "}
              <strong className="text-warm-900">{success.phone}</strong> within 24 hours
              to confirm the items and finalize pricing.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-brand-500">2.</span>
            <span>
              Once we agree, you&apos;ll get a <strong className="text-warm-900">text</strong> with
              a link to view and pay for your final quote.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-brand-500">3.</span>
            <span>That&apos;s it — your event is booked.</span>
          </li>
        </ol>
        <div className="mt-6 inline-flex items-center gap-3 rounded-xl bg-warm-100 px-5 py-3 text-sm">
          <span className="text-warm-500">Quote</span>
          <span className="font-mono text-base font-bold text-warm-900">
            #{success.quoteNumber}
          </span>
          <span className="text-warm-400">·</span>
          <span className="text-warm-700">{success.totalQty} empanadas</span>
          <span className="text-warm-400">·</span>
          <span className="font-bold text-brand-600">
            ~${(success.estimateCents / 100).toFixed(2)}
          </span>
        </div>

        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href={`/catering/quote/${success.leadId}`}>
            <Button size="lg">View this order →</Button>
          </Link>
          {isLoggedIn ? (
            <Link href="/dashboard/catering">
              <Button size="lg" variant="outline">
                See all my catering orders
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button size="lg" variant="outline">
                Sign in to track this order
              </Button>
            </Link>
          )}
        </div>

        <p className="mt-6 text-sm text-warm-500">
          Need it sooner? Call us at{" "}
          <a
            href="tel:4165754421"
            className="font-semibold text-brand-600 hover:underline"
          >
            (416) 575-4421
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      {/* LEFT — picker + contact form */}
      <div className="space-y-10">
        {/* 1. Pick empanadas */}
        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-2xl font-bold text-warm-900">
              <span className="text-brand-500">1.</span> Pick your empanadas
            </h2>
            <span className="text-sm text-warm-500">
              Min {CATERING_MIN_QUANTITY} for catering
            </span>
          </div>
          <p className="mt-2 text-sm text-warm-500">
            Tell us how many of each flavor. Mix and match — we&apos;ll confirm
            availability when we send the quote.
          </p>

          {products.length === 0 ? (
            <div className="mt-6 rounded-xl border border-warm-200 bg-warm-100 p-6 text-center text-warm-600">
              Our menu is being updated. Please call us directly:{" "}
              <a
                href="tel:4165754421"
                className="font-semibold text-brand-600 hover:underline"
              >
                (416) 575-4421
              </a>
            </div>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {products.map((p) => (
                <ProductRow
                  key={p.id}
                  product={p}
                  qty={cart[p.id] ?? 0}
                  onAdd={() => add(p.id)}
                  onRemove={() => remove(p.id)}
                  onSet={(q) => setQty(p.id, q)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 2. Contact + event details */}
        <section>
          <h2 className="text-2xl font-bold text-warm-900">
            <span className="text-brand-500">2.</span> Tell us about you
          </h2>
          <p className="mt-2 text-sm text-warm-500">
            We&apos;ll use this to send you a custom quote. Only name, email, and
            phone are required — the rest helps us tailor it.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Your name" required>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
              />
            </Field>
            <Field label="Email" required error={emailError}>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmailTouched(true)}
                placeholder="jane@example.com"
                aria-invalid={Boolean(emailError)}
              />
            </Field>
            <Field label="Phone" required error={phoneError}>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setPhoneTouched(true)}
                placeholder="(416) 555-0123"
                aria-invalid={Boolean(phoneError)}
              />
            </Field>
            <Field
              label="Event date"
              hint="Optional — leave blank if you're still flexible"
            >
              <Input
                type="date"
                value={eventDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </Field>
            <Field label="Occasion" hint="Optional">
              <Select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
              >
                <option value="">Select an occasion…</option>
                <option value="corporate">Corporate event</option>
                <option value="wedding">Wedding</option>
                <option value="birthday">Birthday</option>
                <option value="festival">Festival / Market</option>
                <option value="school">School / Community</option>
                <option value="graduation">Graduation</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Location" hint="Optional — city or venue">
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Toronto, ON"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                label="Dietary notes"
                hint="Optional — allergens, halal, gluten-free needs, headcount of vegan/vegetarian guests, etc."
              >
                <Textarea
                  rows={2}
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Anything else?"
                hint="Optional — special requests, timing, questions"
              >
                <Textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </Field>
            </div>
          </div>
        </section>
      </div>

      {/* RIGHT — sticky estimate sidebar */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="border-brand-200">
          <CardContent className="space-y-4 p-6">
            <h3 className="text-lg font-bold text-warm-900">Your estimate</h3>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-warm-500">Empanadas</span>
              <span className="font-bold text-warm-900">{totalQty}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-warm-500">Rate</span>
              <span className="font-medium text-brand-600">
                ${(tierCents / 100).toFixed(2)}/ea
                {totalQty >= 100 && (
                  <span className="ml-1.5 rounded bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    Bulk
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-warm-200 pt-4">
              <span className="font-semibold text-warm-900">Estimated total</span>
              <span className="text-2xl font-bold text-brand-600">
                ${(estimateCents / 100).toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-warm-400">
              Final price subject to event details, dietary requests, and
              delivery / setup needs.
            </p>

            {minNotMet && (
              <div className="rounded-lg border border-warm-200 bg-warm-100 px-3 py-2.5 text-sm text-warm-700">
                Catering starts at <strong>{CATERING_MIN_QUANTITY}</strong> empanadas.
                Smaller order?{" "}
                <Link
                  href="/menu"
                  className="font-semibold text-brand-600 hover:underline"
                >
                  Order pickup →
                </Link>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-500/15 px-3 py-2.5 text-sm text-red-600">
                {error}
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={submit}
              disabled={!canSubmit}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? "Sending…" : "Request Quote"}
            </Button>

            <div className="border-t border-warm-200 pt-4 text-center text-sm text-warm-500">
              Or call us:{" "}
              <a
                href="tel:4165754421"
                className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                (416) 575-4421
              </a>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

/* ── Subcomponents ──────────────────────────────────────── */

function ProductRow({
  product,
  qty,
  onAdd,
  onRemove,
  onSet,
}: {
  product: CateringProduct;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
  onSet: (q: number) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-center gap-3 p-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-warm-100">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl">🥟</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-warm-900">
            {product.name}
          </p>
          <div className="mt-0.5 flex flex-wrap gap-1">
            {product.is_vegan && (
              <Badge variant="secondary" className="text-[10px]">
                <Leaf className="mr-0.5 h-2.5 w-2.5" />
                Vegan
              </Badge>
            )}
            {!product.is_vegan && product.is_vegetarian && (
              <Badge variant="secondary" className="text-[10px]">
                <Leaf className="mr-0.5 h-2.5 w-2.5" />
                Veg
              </Badge>
            )}
            {product.is_kid_friendly && (
              <Badge variant="secondary" className="text-[10px]">
                <Baby className="mr-0.5 h-2.5 w-2.5" />
                Kid-friendly
              </Badge>
            )}
          </div>
        </div>
        {qty === 0 ? (
          <Button size="sm" variant="outline" onClick={onAdd} className="h-9 px-3">
            <Plus className="h-4 w-4" />
            Add
          </Button>
        ) : (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={onRemove}
              className="h-8 w-8 p-0"
            >
              <Minus className="h-3 w-3" />
            </Button>
            <Input
              type="number"
              min={0}
              value={qty}
              onChange={(e) => onSet(parseInt(e.target.value, 10) || 0)}
              className="h-8 w-14 text-center"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={onAdd}
              className="h-8 w-8 p-0"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  hint,
  required,
  error,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-warm-700">
        {label}
        {required && <span className="ml-0.5 text-brand-500">*</span>}
      </label>
      {hint && !error && <p className="mt-0.5 text-xs text-warm-400">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
