import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type ProductOptions = {
  flavors?: string[];
  toppings?: string[];
  spreads?: string[];
  recipes?: string[];
};

export type Product = {
  id: string;
  category: string;
  name: string;
  description: string | null;
  price: number;
  sort_order: number;
  options: ProductOptions;
};

export const listProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("id, category, name, description, price, sort_order, options")
    .eq("available", true)
    .order("category", { ascending: true })
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("listProducts error", error);
    return { products: [] as Product[], error: "Could not load menu" };
  }

  return {
    products: (data ?? []).map((p) => ({
      ...p,
      price: Number(p.price),
      options: (p.options ?? {}) as ProductOptions,
    })) as Product[],
    error: null,
  };
});
