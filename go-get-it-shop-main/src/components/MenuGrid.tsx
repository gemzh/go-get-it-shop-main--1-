import { useState } from "react";
import type { Product } from "@/lib/products.functions";
import { CustomizeDialog } from "./CustomizeDialog";
import { formatUSD } from "@/lib/cart";
import { Plus } from "lucide-react";
import batidasImg from "@/assets/cat-batidas.jpg";
import megaTeImg from "@/assets/cat-megate.jpg";
import brunchImg from "@/assets/cat-brunch.jpg";

const CATEGORY_META: Record<string, { label: string; image: string; tagline: string }> = {
  batidas: {
    label: "Batidas",
    image: batidasImg,
    tagline: "High-protein meal-replacement shakes — 13 flavors, 6 signature recipes.",
  },
  mega_te: {
    label: "Mega Té",
    image: megaTeImg,
    tagline: "Fresh, energizing tea drinks — over 40 flavors to mix and match.",
  },
  brunch: {
    label: "Brunch",
    image: brunchImg,
    tagline: "Waffles, crepas & pancakes — your morning, leveled up.",
  },
};

export function MenuGrid({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  const grouped = products.reduce<Record<string, Product[]>>((acc, p) => {
    (acc[p.category] ??= []).push(p);
    return acc;
  }, {});

  const categoryOrder = ["batidas", "mega_te", "brunch"];

  return (
    <>
      {categoryOrder
        .filter((c) => grouped[c]?.length)
        .map((cat) => {
          const meta = CATEGORY_META[cat];
          return (
            <section key={cat} id={cat} className="scroll-mt-24">
              <div className="relative grid items-center gap-6 overflow-hidden rounded-3xl bg-card p-6 shadow-sm md:grid-cols-[1fr_auto] md:p-8">
                <div>
                  <h2 className="font-display text-4xl md:text-5xl text-primary">{meta.label}</h2>
                  <p className="mt-2 max-w-xl text-muted-foreground">{meta.tagline}</p>
                </div>
                <img
                  src={meta.image}
                  alt={meta.label}
                  loading="lazy"
                  width={1024}
                  height={1024}
                  className="h-32 w-32 rounded-2xl object-cover md:h-40 md:w-40"
                />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {grouped[cat].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelected(p);
                      setOpen(true);
                    }}
                    className="group relative flex flex-col rounded-2xl border bg-card p-5 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="font-display text-2xl text-primary group-hover:text-primary">{p.name}</div>
                    {p.description && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-extrabold">{formatUSD(p.price)}</span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110">
                        <Plus className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}

      <CustomizeDialog product={selected} open={open} onOpenChange={setOpen} />
    </>
  );
}
