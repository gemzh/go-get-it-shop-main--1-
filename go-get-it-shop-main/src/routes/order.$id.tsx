import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getOrder } from "@/lib/orders.functions";
import { formatUSD } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Check, MapPin, Phone } from "lucide-react";
import { PICKUP_ADDRESS } from "@/components/Footer";

export const Route = createFileRoute("/order/$id")({
  head: () => ({
    meta: [
      { title: "Order confirmed — Fraçai Nutrition" },
      { name: "description", content: "Your order has been received. We'll have it ready for pickup." },
    ],
  }),
  component: OrderPage,
  errorComponent: ({ error, reset }) => {
    const router = useRouter();
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-primary">Order not available</h1>
        <p className="mt-2 text-muted-foreground">{error.message}</p>
        <Button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-full"
        >
          Try again
        </Button>
      </div>
    );
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl text-primary">Order not found</h1>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/menu">Back to menu</Link>
      </Button>
    </div>
  ),
});

function OrderPage() {
  const { id } = Route.useParams();
  const fetchOrder = useServerFn(getOrder);
  const { data, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrder({ data: { id } }),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">
        Loading your order…
      </div>
    );
  }

  if (!data?.order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-primary">Order not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/menu">Back to menu</Link>
        </Button>
      </div>
    );
  }

  const { order, items } = data;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent">
          <Check className="h-8 w-8 text-accent-foreground" />
        </div>
        <h1 className="mt-4 font-display text-4xl text-primary md:text-5xl">
          Thanks, {order.customer_name.split(" ")[0]}!
        </h1>
        <p className="mt-2 text-muted-foreground">
          Order <span className="font-bold text-foreground">#{order.order_number}</span> received.
          We'll text you when it's ready.
        </p>
      </div>

      <section className="mt-6 rounded-3xl border bg-card p-6 shadow-sm">
        <h2 className="font-display text-2xl text-primary">Pickup</h2>
        <div className="mt-3 space-y-2 text-sm">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {PICKUP_ADDRESS}
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" />
            <a href={`tel:${order.customer_phone}`} className="hover:text-primary">
              {order.customer_phone}
            </a>
          </p>
          {order.notes && (
            <p className="rounded-md bg-secondary p-3 text-xs text-muted-foreground whitespace-pre-wrap">
              {order.notes}
            </p>
          )}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary capitalize">
            {order.status}
          </span>
          <span className="rounded-full bg-secondary px-3 py-1 font-semibold capitalize">
            {order.payment_method === "online" ? "Pay online" : "Pay at pickup"} · {order.payment_status}
          </span>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border bg-card p-6 shadow-sm">
        <h2 className="font-display text-2xl text-primary">Your items</h2>
        <ul className="mt-3 divide-y">
          {items.map((i) => (
            <li key={i.id} className="py-3">
              <div className="flex justify-between gap-3">
                <div>
                  <div className="font-semibold">
                    {i.quantity}× {i.name}
                  </div>
                  {Object.entries(i.selections as Record<string, unknown>).length > 0 && (
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {Object.entries(i.selections as Record<string, string | string[]>)
                        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
                        .join(" · ")}
                    </div>
                  )}
                </div>
                <div className="font-semibold">{formatUSD(i.unit_price * i.quantity)}</div>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatUSD(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax</span>
            <span>{formatUSD(order.tax)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t pt-2 text-lg font-extrabold">
            <span>Total</span>
            <span>{formatUSD(order.total)}</span>
          </div>
        </div>
      </section>

      <div className="mt-8 text-center">
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/menu">Order something else</Link>
        </Button>
      </div>
    </div>
  );
}
