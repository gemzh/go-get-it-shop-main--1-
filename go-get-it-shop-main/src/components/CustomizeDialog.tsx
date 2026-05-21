import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Minus, Plus } from "lucide-react";
import type { Product } from "@/lib/products.functions";
import { useCart, formatUSD } from "@/lib/cart";
import { toast } from "sonner";

type Props = {
  product: Product | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
};

type SingleGroup = { key: string; label: string; options: string[] };
type MultiGroup = { key: string; label: string; options: string[]; max: number };

function buildGroups(product: Product): { singles: SingleGroup[]; multis: MultiGroup[] } {
  const o = product.options ?? {};
  const singles: SingleGroup[] = [];
  const multis: MultiGroup[] = [];

  if (o.flavors?.length) singles.push({ key: "flavor", label: "Choose a flavor", options: o.flavors });
  if (o.recipes?.length)
    singles.push({ key: "recipe", label: "Or pick a signature recipe (optional)", options: ["None", ...o.recipes] });
  if (o.spreads?.length) singles.push({ key: "spread", label: "Spread", options: o.spreads });
  if (o.toppings?.length)
    multis.push({ key: "toppings", label: "Toppings (up to 3)", options: o.toppings, max: 3 });

  return { singles, multis };
}

export function CustomizeDialog({ product, open, onOpenChange }: Props) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [singles, setSingles] = useState<Record<string, string>>({});
  const [multis, setMultis] = useState<Record<string, string[]>>({});

  if (!product) return null;
  const groups = buildGroups(product);

  function toggleMulti(key: string, value: string, max: number) {
    setMultis((prev) => {
      const cur = prev[key] ?? [];
      if (cur.includes(value)) return { ...prev, [key]: cur.filter((v) => v !== value) };
      if (cur.length >= max) {
        toast.info(`You can pick up to ${max}`);
        return prev;
      }
      return { ...prev, [key]: [...cur, value] };
    });
  }

  function handleAdd() {
    if (!product) return;
    // Required: at least flavor on batidas/mega_te
    if (groups.singles.find((g) => g.key === "flavor") && !singles.flavor) {
      toast.error("Please choose a flavor");
      return;
    }
    const selections: Record<string, string | string[]> = {};
    Object.entries(singles).forEach(([k, v]) => {
      if (v && v !== "None") selections[k] = v;
    });
    Object.entries(multis).forEach(([k, v]) => {
      if (v.length) selections[k] = v;
    });

    add({
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity: qty,
      selections,
    });
    toast.success(`${product.name} added to cart`);
    onOpenChange(false);
    setQty(1);
    setSingles({});
    setMultis({});
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl text-primary">{product.name}</DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {groups.singles.map((g) => (
            <div key={g.key}>
              <Label className="text-sm font-bold">{g.label}</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {g.options.map((opt) => {
                  const active = singles[g.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSingles((p) => ({ ...p, [g.key]: opt }))}
                      className={[
                        "rounded-full px-3 py-1.5 text-sm font-medium border transition-colors",
                        active
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border bg-background hover:border-primary/60",
                      ].join(" ")}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {groups.multis.map((g) => (
            <div key={g.key}>
              <Label className="text-sm font-bold">{g.label}</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {g.options.map((opt) => {
                  const active = (multis[g.key] ?? []).includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMulti(g.key, opt, g.max)}
                      className={[
                        "rounded-full px-3 py-1.5 text-sm font-medium border transition-colors",
                        active
                          ? "bg-accent text-accent-foreground border-accent"
                          : "border-border bg-background hover:border-accent/60",
                      ].join(" ")}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter className="!justify-between gap-2 sm:!flex-row sm:!justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-8 text-center font-bold">{qty}</span>
            <Button variant="outline" size="icon" onClick={() => setQty((q) => q + 1)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={handleAdd} size="lg" className="rounded-full px-6">
            Add · {formatUSD(product.price * qty)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
