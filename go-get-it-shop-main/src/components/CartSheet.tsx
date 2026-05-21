import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart, formatUSD } from "@/lib/cart";
import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

export function CartSheet() {
  const { open, setOpen, lines, remove, setQty, subtotal, count } = useCart();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md gap-0">
        <SheetHeader className="border-b">
          <SheetTitle className="font-display text-2xl text-primary">
            Your cart {count > 0 && <span className="text-base text-muted-foreground">({count})</span>}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">Your cart is empty</p>
              <Button
                onClick={() => setOpen(false)}
                asChild
                className="mt-4 rounded-full"
              >
                <Link to="/menu">Browse menu</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y">
              {lines.map((line) => (
                <li key={line.lineId} className="p-4">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{line.name}</div>
                      {Object.entries(line.selections).length > 0 && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          {Object.entries(line.selections).map(([k, v]) => (
                            <div key={k}>
                              <span className="capitalize">{k}:</span>{" "}
                              <span className="font-medium">{Array.isArray(v) ? v.join(", ") : v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{formatUSD(line.unitPrice * line.quantity)}</div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() => setQty(line.lineId, line.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-7 text-center text-sm font-bold">{line.quantity}</span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() => setQty(line.lineId, line.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove(line.lineId)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <SheetFooter className="border-t bg-secondary/40">
            <div className="w-full space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold">{formatUSD(subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Taxes calculated at checkout.</p>
              <Button
                asChild
                size="lg"
                className="w-full rounded-full"
                onClick={() => setOpen(false)}
              >
                <Link to="/checkout">Checkout</Link>
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
