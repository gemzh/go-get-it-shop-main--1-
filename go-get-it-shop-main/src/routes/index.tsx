import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroShake from "@/assets/hero-shake.jpg";
import batidasImg from "@/assets/cat-batidas.jpg";
import megaTeImg from "@/assets/cat-megate.jpg";
import brunchImg from "@/assets/cat-brunch.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fraçai Nutrition — Order Online · Carolina, PR" },
      {
        name: "description",
        content:
          "Order high-protein shakes, Mega Té fresh drinks and made-fresh brunch online for pickup in Carolina, Puerto Rico.",
      },
    ],
  }),
  component: HomePage,
});

const categories = [
  {
    href: "/menu",
    hash: "batidas",
    title: "Batidas",
    desc: "Protein shakes, 13 flavors",
    img: batidasImg,
    color: "from-pink-200 to-pink-100",
  },
  {
    href: "/menu",
    hash: "mega_te",
    title: "Mega Té",
    desc: "Fresh drinks, 40+ flavors",
    img: megaTeImg,
    color: "from-orange-200 to-yellow-100",
  },
  {
    href: "/menu",
    hash: "brunch",
    title: "Brunch",
    desc: "Waffles · Crepas · Pancakes",
    img: brunchImg,
    color: "from-lime-200 to-green-100",
  },
];

function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="blob bg-[var(--brand-pink)]/70 -top-20 -left-20 h-72 w-72"
          aria-hidden
        />
        <div
          className="blob bg-[var(--brand-lime)]/70 top-40 -right-24 h-80 w-80"
          aria-hidden
        />
        <div
          className="blob bg-[var(--brand-purple)]/70 -bottom-20 left-1/3 h-64 w-64"
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20 lg:py-28">
          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent/40 px-3 py-1 text-xs font-bold uppercase tracking-widest text-accent-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Order ahead · Skip the line
            </div>
            <h1 className="mt-4 font-display text-5xl leading-[1.05] text-primary sm:text-6xl md:text-7xl">
              Real fuel.
              <br />
              Real flavor.
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              High-protein batidas, refreshing Mega Té, and made-fresh brunch — built around you.
              Customize your order, pay your way, pick it up in Carolina.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full text-base px-7 h-12">
                <Link to="/menu">
                  Order now <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full text-base px-7 h-12">
                <Link to="/about">Where to find us</Link>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" /> Villa Carolina, PR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" /> Open 7 days
              </span>
            </div>
          </div>

          <div className="relative">
            <img
              src={heroShake}
              alt="Fresh protein shake topped with whipped cream and pistachios with strawberries"
              width={1600}
              height={1280}
              className="mx-auto h-auto w-full max-w-md rounded-3xl object-cover shadow-2xl md:max-w-lg"
            />
          </div>
        </div>
      </section>

      {/* CATEGORY TILES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.title}
              to={c.href}
              hash={c.hash}
              className="group relative overflow-hidden rounded-3xl bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <img
                src={c.img}
                alt={c.title}
                loading="lazy"
                width={1024}
                height={1024}
                className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-5">
                <div className="font-display text-3xl text-primary">{c.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary group-hover:underline">
                  Browse <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 className="font-display text-4xl text-center text-primary md:text-5xl">How it works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { n: "1", t: "Customize", d: "Pick your flavor, recipe and toppings. Up to 3 toppings, your way." },
            { n: "2", t: "Pay how you like", d: "Pay online securely, or just pay at pickup. No fees, no friction." },
            { n: "3", t: "Pick it up", d: "We'll have it ready and waiting. Skip the line, get your fuel." },
          ].map((s) => (
            <div key={s.n} className="rounded-3xl border bg-card p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-display text-2xl text-primary-foreground">
                {s.n}
              </div>
              <h3 className="mt-4 text-xl font-extrabold">{s.t}</h3>
              <p className="mt-1 text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg" className="rounded-full px-8 h-12 text-base">
            <Link to="/menu">
              Start your order <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
