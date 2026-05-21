import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useCart, formatUSD } from "@/lib/cart";
import { createOrder } from "@/lib/orders.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, Store, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { HOURS, PICKUP_ADDRESS } from "@/components/Footer";

const TAX_RATE = 0.115;

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Fraçai Nutrition" },
      { name: "description", content: "Finish your order and choose how to pay." },
    ],
  }),
  component: CheckoutPage,
});

function pickupSlots(): string[] {
  // Build 7 slots at 15-min intervals starting in 20 min
  const now = new Date();
  const slots: string[] = [];
  const base = new Date(now.getTime() + 20 * 60 * 1000);
  base.setMinutes(Math.ceil(base.getMinutes() / 15) * 15, 0, 0);
  for (let i = 0; i < 8; i++) {
    const t = new Date(base.getTime() + i * 15 * 60 * 1000);
    slots.push(
      t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
    );
  }
  return slots;
}

function CheckoutPage() {
  const { lines, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const placeOrder = useServerFn(createOrder);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickup, setPickup] = useState<string>("ASAP");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<"pickup" | "online">("pickup");
  const [submitting, setSubmitting] = useState(false);

  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }
    if (lines.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    setSubmitting(true);
    try {
      const result = await placeOrder({
        data: {
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerEmail: email.trim(),
          pickupTime: pickup,
          notes: notes.trim(),
          paymentMethod: payment,
          items: lines.map((l) => ({
            productId: l.productId,
            name: l.name,
            unitPrice: l.unitPrice,
            quantity: l.quantity,
            selections: l.selections,
          })),
        },
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      clear();
      toast.success(`Order #${result.orderNumber} placed!`);
      navigate({ to: "/order/$id", params: { id: result.orderId } });
    } catch (err) {
      console.error(err);
      toast.error("Could not place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
        <h1 className="mt-4 font-display text-4xl text-primary">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Pick something delicious to get started.</p>
        <Button asChild className="mt-6 rounded-full" size="lg">
          <Link to="/menu">Browse menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
      <h1 className="font-display text-5xl text-primary md:text-6xl">Checkout</h1>
      <p className="mt-1 text-muted-foreground">Almost there — just a few details.</p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {/* Contact */}
          <section className="rounded-3xl border bg-card p-6 shadow-sm">
            <h2 className="font-display text-2xl text-primary">Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Full name *</Label>
                <Input id="name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  required
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1"
                  placeholder="(787) 555-1234"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="email">Email (optional)</Label>
                <Input
                  id="email"
                  type="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1"
                  placeholder="So we can send your receipt"
                />
              </div>
            </div>
          </section>

          {/* Pickup */}
          <section className="rounded-3xl border bg-card p-6 shadow-sm">
            <h2 className="font-display text-2xl text-primary">Pickup time</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {PICKUP_ADDRESS} · Open today: {HOURS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1].time}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["ASAP", ...pickupSlots()].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setPickup(slot)}
                  className={[
                    "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    pickup === slot
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:border-primary/60",
                  ].join(" ")}
                >
                  {slot}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Allergies, special instructions…"
                className="mt-1"
              />
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-3xl border bg-card p-6 shadow-sm">
            <h2 className="font-display text-2xl text-primary">Payment</h2>
            <RadioGroup
              value={payment}
              onValueChange={(v) => setPayment(v as "pickup" | "online")}
              className="mt-4 grid gap-3 sm:grid-cols-2"
            >
              <label
                htmlFor="pay-pickup"
                className={[
                  "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
                  payment === "pickup" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40",
                ].join(" ")}
              >
                <RadioGroupItem value="pickup" id="pay-pickup" className="mt-1" />
                <div>
                  <div className="flex items-center gap-2 font-bold">
                    <Store className="h-4 w-4 text-primary" /> Pay at pickup
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Cash, card or ATH Móvil when you grab your order.
                  </p>
                </div>
              </label>

              <label
                htmlFor="pay-online"
                className={[
                  "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
                  payment === "online" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40",
                ].join(" ")}
              >
                <RadioGroupItem value="online" id="pay-online" className="mt-1" />
                <div>
                  <div className="flex items-center gap-2 font-bold">
                    <CreditCard className="h-4 w-4 text-primary" /> Pay online
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Secure card checkout. (Activates once Stripe is enabled.)
                  </p>
                </div>
              </label>
            </RadioGroup>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 self-start rounded-3xl border bg-card p-6 shadow-sm">
          <h2 className="font-display text-2xl text-primary">Order summary</h2>
          <ul className="mt-4 divide-y">
            {lines.map((l) => (
              <li key={l.lineId} className="py-3 text-sm">
                <div className="flex justify-between gap-3">
                  <div>
                    <div className="font-semibold">
                      {l.quantity}× {l.name}
                    </div>
                    {Object.entries(l.selections).length > 0 && (
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {Object.entries(l.selections)
                          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
                          .join(" · ")}
                      </div>
                    )}
                  </div>
                  <div className="font-semibold">{formatUSD(l.unitPrice * l.quantity)}</div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatUSD(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax (IVU 11.5%)</span>
              <span>{formatUSD(tax)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t pt-2 text-lg font-extrabold">
              <span>Total</span>
              <span>{formatUSD(total)}</span>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="mt-6 w-full rounded-full text-base h-12"
          >
            {submitting ? "Placing order…" : `Place order · ${formatUSD(total)}`}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            By placing your order you agree to our pickup terms.
          </p>
        </aside>
      </form>
    </div>
  );
}
