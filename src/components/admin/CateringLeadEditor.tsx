"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import {
  Plus,
  Minus,
  Loader2,
  Send,
  Save,
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Truck,
  Clock,
} from "lucide-react";
import { tierCentsPerEmpanada, CATERING_MIN_QUANTITY } from "@/lib/limits";
import {
  updateCateringLead,
  sendCateringQuote,
} from "@/app/actions/catering-admin";

export type AdminProduct = {
  id: string;
  name: string;
  price_cents: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_vegan: boolean;
};

type ItemSnapshot = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price_cents: number;
};

export type LeadDetail = {
  id: string;
  customer_name: string;
  email: string;
  phone: string;
  status: string;
  payment_status: string;
  items: ItemSnapshot[];
  total_quantity: number;
  estimate_cents: number;
  revised_items: ItemSnapshot[] | null;
  revised_total_quantity: number | null;
  revised_estimate_cents: number | null;
  admin_notes: string | null;
  event_date: string | null;
  occasion: string | null;
  location: string | null;
  dietary_notes: string | null;
  message: string | null;
  created_at: string;
  paid_at: string | null;
  quote_sent_at: string | null;
  fulfillment_status: string;
  prepared_at: string | null;
  delivered_at: string | null;
};

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quoted", label: "Quoted" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function CateringLeadEditor({
  lead,
  products,
}: {
  lead: LeadDetail;
  products: AdminProduct[];
}) {
  // Cart starts from revised_items if the admin already saved a revision,
  // otherwise from the customer's submitted items.
  const initialCart = useMemo(() => {
    const source = lead.revised_items ?? lead.items;
    const map: Record<string, number> = {};
    for (const item of source) {
      map[item.product_id] = item.quantity;
    }
    return map;
  }, [lead.items, lead.revised_items]);

  const router = useRouter();
  const [cart, setCart] = useState<Record<string, number>>(initialCart);
  const [status, setStatus] = useState<string>(lead.status);
  const [adminNotes, setAdminNotes] = useState<string>(lead.admin_notes ?? "");

  const [savePending, startSave] = useTransition();
  const [sendPending, startSend] = useTransition();
  const [fulfillPending, startFulfill] = useTransition();
  const [feedback, setFeedback] = useState<
    | { kind: "success" | "warning" | "error"; message: string; quoteUrl?: string }
    | null
  >(null);

  const totalQty = useMemo(
    () => Object.values(cart).reduce((s, q) => s + q, 0),
    [cart]
  );
  const tierCents = tierCentsPerEmpanada(Math.max(totalQty, CATERING_MIN_QUANTITY));
  const estimateCents = totalQty * tierCents;

  const itemsDirty = !shallowSameMap(cart, initialCart);
  const statusDirty = status !== lead.status;
  const notesDirty = (adminNotes ?? "") !== (lead.admin_notes ?? "");
  const dirty = itemsDirty || statusDirty || notesDirty;

  const minNotMet = totalQty < CATERING_MIN_QUANTITY;
  const isPaid = lead.payment_status === "paid";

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

  function save() {
    setFeedback(null);
    if (itemsDirty && minNotMet) {
      setFeedback({
        kind: "error",
        message: `Revised quote must be at least ${CATERING_MIN_QUANTITY} empanadas.`,
      });
      return;
    }
    startSave(async () => {
      const result = await updateCateringLead({
        leadId: lead.id,
        ...(statusDirty
          ? {
              status: status as
                | "new"
                | "contacted"
                | "quoted"
                | "won"
                | "lost",
            }
          : {}),
        ...(notesDirty ? { adminNotes: adminNotes.trim() || null } : {}),
        ...(itemsDirty
          ? {
              revisedItems: Object.entries(cart)
                .filter(([, q]) => q > 0)
                .map(([productId, quantity]) => ({ productId, quantity })),
            }
          : {}),
      });
      if ("error" in result && result.error) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({ kind: "success", message: "Saved." });
      // Re-fetch the server-rendered lead so revised_items / status /
      // admin_notes props update in place. Without this, the Send button
      // stays disabled because !lead.revised_items is still true on the
      // stale prop, even though the DB now has the revision.
      router.refresh();
    });
  }

  function send() {
    setFeedback(null);
    if (itemsDirty || minNotMet) {
      setFeedback({
        kind: "error",
        message:
          "Save the revised quote first (at least 50 empanadas), then send.",
      });
      return;
    }
    if (!lead.revised_items) {
      setFeedback({
        kind: "error",
        message: "Enter the revised items + price first, save, then send.",
      });
      return;
    }
    startSend(async () => {
      const result = await sendCateringQuote({ leadId: lead.id });
      if ("error" in result && result.error) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      if ("smsFailed" in result && result.smsFailed) {
        setFeedback({
          kind: "warning",
          message: `Quote saved but the SMS to ${lead.phone} failed: ${result.smsError ?? "unknown"}. Copy the link and send it manually.`,
          quoteUrl: result.quoteUrl,
        });
        router.refresh();
        return;
      }
      setFeedback({
        kind: "success",
        message: `Quote sent to ${lead.phone}.`,
        quoteUrl: "quoteUrl" in result ? result.quoteUrl : undefined,
      });
      router.refresh();
    });
  }

  function advanceFulfillment(target: "pending" | "prepared" | "delivered") {
    if (target === lead.fulfillment_status) return;
    setFeedback(null);
    startFulfill(async () => {
      const result = await updateCateringLead({
        leadId: lead.id,
        fulfillmentStatus: target,
      });
      if ("error" in result && result.error) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      router.refresh();
    });
  }

  const sortedProducts = products;
  const cartProductIds = new Set(Object.keys(cart));
  const inCart = sortedProducts.filter((p) => cartProductIds.has(p.id) && (cart[p.id] ?? 0) > 0);
  const notInCart = sortedProducts.filter(
    (p) => !cartProductIds.has(p.id) || (cart[p.id] ?? 0) === 0
  );

  const fulfillmentDone = lead.fulfillment_status === "delivered";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* LEFT — fulfillment (once paid) + items + notes */}
      <div className="space-y-6">
        {isPaid && (
          <Card className="border-brand-300">
            <CardContent className="p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-warm-900">
                  Fulfillment
                </h2>
                {fulfillmentDone && (
                  <span className="text-xs font-semibold text-green-700">
                    ✓ Order delivered
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-warm-500">
                {fulfillmentDone
                  ? "This catering job is complete."
                  : "Click the next stage as the order moves through the kitchen."}
              </p>

              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                <FulfillmentStageButton
                  icon={Clock}
                  label="Pending"
                  description="Awaiting kitchen"
                  active={lead.fulfillment_status === "pending"}
                  done={lead.fulfillment_status !== "pending"}
                  timestamp={null}
                  pending={fulfillPending}
                  onClick={() => advanceFulfillment("pending")}
                />
                <FulfillmentStageButton
                  icon={ChefHat}
                  label="Prepared"
                  description="Kitchen done cooking"
                  active={lead.fulfillment_status === "prepared"}
                  done={lead.fulfillment_status === "delivered"}
                  timestamp={lead.prepared_at}
                  pending={fulfillPending}
                  onClick={() => advanceFulfillment("prepared")}
                />
                <FulfillmentStageButton
                  icon={Truck}
                  label="Delivered"
                  description="Handed off to customer"
                  active={lead.fulfillment_status === "delivered"}
                  done={false}
                  timestamp={lead.delivered_at}
                  pending={fulfillPending}
                  onClick={() => advanceFulfillment("delivered")}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Original (read-only) */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold text-warm-900">
                What the customer requested
              </h2>
              <span className="text-xs text-warm-500">
                {lead.total_quantity} empanadas · {fmt(lead.estimate_cents)} estimated
              </span>
            </div>
            <ul className="mt-4 divide-y divide-warm-100">
              {lead.items.map((it) => (
                <li
                  key={it.product_id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="text-warm-700">{it.name}</span>
                  <span className="font-mono text-warm-900">×{it.quantity}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Editable */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold text-warm-900">Revised quote</h2>
              <span className="text-xs text-warm-500">
                {totalQty} empanadas · {fmt(estimateCents)}
                {totalQty >= 100 ? " · bulk rate" : ""}
              </span>
            </div>
            <p className="mt-1 text-xs text-warm-500">
              Adjust quantities to match what you agreed on the call.
            </p>

            {inCart.length > 0 && (
              <div className="mt-5 space-y-2">
                {inCart.map((p) => (
                  <ProductPickerRow
                    key={p.id}
                    product={p}
                    qty={cart[p.id] ?? 0}
                    onAdd={() => add(p.id)}
                    onRemove={() => remove(p.id)}
                    onSet={(q) => setQty(p.id, q)}
                    disabled={isPaid}
                  />
                ))}
              </div>
            )}

            {notInCart.length > 0 && !isPaid && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-brand-600 hover:underline">
                  + Add another flavor ({notInCart.length} not in cart)
                </summary>
                <div className="mt-3 space-y-2">
                  {notInCart.map((p) => (
                    <ProductPickerRow
                      key={p.id}
                      product={p}
                      qty={0}
                      onAdd={() => add(p.id)}
                      onRemove={() => remove(p.id)}
                      onSet={(q) => setQty(p.id, q)}
                      disabled={false}
                    />
                  ))}
                </div>
              </details>
            )}

            {minNotMet && (
              <div className="mt-4 rounded-lg bg-warm-100 px-3 py-2 text-sm text-warm-700">
                Catering minimum is {CATERING_MIN_QUANTITY} empanadas.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin notes */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-base font-semibold text-warm-900">Call notes</h2>
            <p className="mt-1 text-xs text-warm-500">
              Internal-only. Capture what the customer said on the phone — special
              requests, preferred contact times, anything you want the next admin
              to know.
            </p>
            <Textarea
              className="mt-3"
              rows={5}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              disabled={isPaid}
              placeholder="Called Jane at 2:15pm — added 6 chicken, removed 4 veggie, agreed on $250 final…"
            />
          </CardContent>
        </Card>
      </div>

      {/* RIGHT — sticky actions */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="border-brand-200">
          <CardContent className="space-y-4 p-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-warm-500">Status</p>
              <Select
                className="mt-1.5"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={isPaid}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="rounded-xl bg-warm-100 p-3">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-warm-500">Revised total</span>
                <span className="text-lg font-bold text-brand-600">
                  {fmt(estimateCents)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-warm-400">
                {totalQty} × {fmt(tierCents)}
              </p>
            </div>

            {feedback && (
              <div
                className={
                  "rounded-lg px-3 py-2.5 text-sm " +
                  (feedback.kind === "success"
                    ? "bg-green-500/10 text-green-700"
                    : feedback.kind === "warning"
                      ? "bg-yellow-500/15 text-yellow-800"
                      : "bg-red-500/15 text-red-700")
                }
              >
                <div className="flex items-start gap-2">
                  {feedback.kind === "success" && <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />}
                  {feedback.kind === "warning" && <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />}
                  <div>
                    {feedback.message}
                    {feedback.quoteUrl && (
                      <div className="mt-1.5">
                        <a
                          href={feedback.quoteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-mono text-xs underline"
                        >
                          {feedback.quoteUrl}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <Button
              className="w-full"
              variant="outline"
              onClick={save}
              disabled={!dirty || savePending || isPaid}
            >
              {savePending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save changes
            </Button>

            <Button
              className="w-full"
              onClick={send}
              disabled={
                sendPending ||
                isPaid ||
                itemsDirty ||
                statusDirty ||
                notesDirty ||
                !lead.revised_items
              }
            >
              {sendPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {lead.quote_sent_at ? "Resend Quote SMS" : "Send Quote to Customer"}
            </Button>

            {(itemsDirty || statusDirty || notesDirty) && (
              <p className="text-center text-xs text-warm-500">
                Save your changes before sending.
              </p>
            )}
            {!lead.revised_items && !itemsDirty && (
              <p className="text-center text-xs text-warm-500">
                Edit the revised quote and save first, then send.
              </p>
            )}
            {isPaid && (
              <p className="text-center text-xs text-green-700">
                Customer has paid — this lead is locked.
              </p>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

/* ── Subcomponents ──────────────────────────────────────── */

function ProductPickerRow({
  product,
  qty,
  onAdd,
  onRemove,
  onSet,
  disabled,
}: {
  product: AdminProduct;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
  onSet: (q: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-warm-200 px-3 py-2">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-warm-100">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="40px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-lg">🥟</div>
        )}
      </div>
      <span className="flex-1 text-sm font-medium text-warm-900">{product.name}</span>
      {qty === 0 ? (
        <Button size="sm" variant="outline" onClick={onAdd} disabled={disabled}>
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      ) : (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={onRemove}
            disabled={disabled}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <Input
            type="number"
            min={0}
            value={qty}
            onChange={(e) => onSet(parseInt(e.target.value, 10) || 0)}
            disabled={disabled}
            className="h-8 w-14 text-center"
          />
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={onAdd}
            disabled={disabled}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}

function FulfillmentStageButton({
  icon: Icon,
  label,
  description,
  active,
  done,
  timestamp,
  pending,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  active: boolean;
  done: boolean;
  timestamp: string | null;
  pending: boolean;
  onClick: () => void;
}) {
  const reachedAt = timestamp
    ? new Date(timestamp).toLocaleString("en-CA", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className={
        "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors disabled:opacity-60 " +
        (active
          ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20"
          : done
            ? "border-green-300 bg-green-50 hover:border-green-400"
            : "border-warm-200 bg-warm-50 hover:border-warm-300 hover:bg-warm-100")
      }
    >
      <div className="flex items-center gap-2">
        <Icon
          className={
            "h-4 w-4 " +
            (active ? "text-brand-500" : done ? "text-green-600" : "text-warm-400")
          }
        />
        <span
          className={
            "text-sm font-semibold " +
            (active ? "text-brand-700" : done ? "text-green-800" : "text-warm-700")
          }
        >
          {label}
        </span>
        {done && !active && <span className="ml-auto text-xs text-green-600">✓</span>}
      </div>
      <p className="text-xs text-warm-500">{description}</p>
      {reachedAt && (
        <p className="text-[10px] uppercase tracking-wide text-warm-400">
          {reachedAt}
        </p>
      )}
    </button>
  );
}

function shallowSameMap(a: Record<string, number>, b: Record<string, number>) {
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}
