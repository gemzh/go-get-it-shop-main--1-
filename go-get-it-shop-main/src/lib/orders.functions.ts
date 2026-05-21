import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const SelectionsSchema = z.record(
  z.string().min(1).max(40),
  z.union([z.string().max(80), z.array(z.string().max(80)).max(20)]),
);

const ItemSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().min(1).max(120),
  unitPrice: z.number().min(0).max(500),
  quantity: z.number().int().min(1).max(50),
  selections: SelectionsSchema.default({}),
});

const CreateOrderSchema = z.object({
  customerName: z.string().trim().min(1).max(80),
  customerPhone: z.string().trim().min(7).max(30),
  customerEmail: z.string().trim().email().max(120).optional().or(z.literal("")),
  pickupTime: z.string().min(1).max(40), // ISO or label
  notes: z.string().max(500).optional().or(z.literal("")),
  paymentMethod: z.enum(["pickup", "online"]),
  items: z.array(ItemSchema).min(1).max(40),
});

const TAX_RATE = 0.115; // Puerto Rico IVU

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => CreateOrderSchema.parse(input))
  .handler(async ({ data }) => {
    // Re-price server-side against DB to prevent tampering
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const { data: prods, error: prodErr } = await supabaseAdmin
      .from("products")
      .select("id, name, price, available")
      .in("id", productIds);

    if (prodErr || !prods) {
      console.error("createOrder product lookup failed", prodErr);
      return { ok: false as const, error: "Could not validate cart" };
    }

    const priceMap = new Map(prods.map((p) => [p.id, p]));
    for (const item of data.items) {
      const p = priceMap.get(item.productId);
      if (!p || !p.available) {
        return { ok: false as const, error: `Item no longer available: ${item.name}` };
      }
    }

    let subtotal = 0;
    const itemsToInsert = data.items.map((item) => {
      const dbPrice = Number(priceMap.get(item.productId)!.price);
      subtotal += dbPrice * item.quantity;
      return {
        product_id: item.productId,
        name: item.name,
        quantity: item.quantity,
        unit_price: dbPrice,
        selections: item.selections,
      };
    });

    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;

    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_name: data.customerName,
        customer_phone: data.customerPhone,
        customer_email: data.customerEmail || null,
        pickup_time: null,
        notes: (data.notes || "") + (data.pickupTime ? `\nPickup: ${data.pickupTime}` : ""),
        subtotal,
        tax,
        total,
        payment_method: data.paymentMethod,
        payment_status: "pending",
        status: "received",
      })
      .select("id, order_number, total")
      .single();

    if (orderErr || !order) {
      console.error("createOrder insert order failed", orderErr);
      return { ok: false as const, error: "Could not place order" };
    }

    const { error: itemsErr } = await supabaseAdmin.from("order_items").insert(
      itemsToInsert.map((i) => ({ ...i, order_id: order.id })),
    );

    if (itemsErr) {
      console.error("createOrder insert items failed", itemsErr);
      // best-effort cleanup
      await supabaseAdmin.from("orders").delete().eq("id", order.id);
      return { ok: false as const, error: "Could not place order" };
    }

    return {
      ok: true as const,
      orderId: order.id,
      orderNumber: order.order_number,
      total: Number(order.total),
    };
  });

export const getOrder = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id, order_number, customer_name, customer_phone, customer_email, notes, subtotal, tax, total, payment_method, payment_status, status, created_at",
      )
      .eq("id", data.id)
      .single();

    if (error || !order) return { order: null, items: [] };

    const { data: items } = await supabaseAdmin
      .from("order_items")
      .select("id, name, quantity, unit_price, selections")
      .eq("order_id", data.id);

    return {
      order: {
        ...order,
        subtotal: Number(order.subtotal),
        tax: Number(order.tax),
        total: Number(order.total),
      },
      items: (items ?? []).map((i) => ({
        ...i,
        unit_price: Number(i.unit_price),
      })),
    };
  });
