import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listProducts } from "@/lib/products.functions";
import { MenuGrid } from "@/components/MenuGrid";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — Fraçai Nutrition" },
      {
        name: "description",
        content:
          "Browse the full Fraçai Nutrition menu: batidas, Mega Té and brunch. Customize and order online for pickup.",
      },
    ],
  }),
  component: MenuPage,
  errorComponent: ({ error, reset }) => {
    const router = useRouter();
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-primary">Menu unavailable</h1>
        <p className="mt-2 text-muted-foreground">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex items-center rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground"
        >
          Try again
        </button>
      </div>
    );
  },
});

function MenuPage() {
  const fetchProducts = useServerFn(listProducts);
  const { data, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
      <div className="mb-8">
        <h1 className="font-display text-5xl text-primary md:text-6xl">Our Menu</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Tap any item to customize and add it to your cart.
        </p>
      </div>

      {isLoading || !data ? (
        <div className="space-y-10">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <Skeleton className="h-40 w-full rounded-3xl" />
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-40 rounded-2xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : data.error ? (
        <p className="text-destructive">{data.error}</p>
      ) : (
        <div className="space-y-12">
          <MenuGrid products={data.products} />
        </div>
      )}
    </div>
  );
}
