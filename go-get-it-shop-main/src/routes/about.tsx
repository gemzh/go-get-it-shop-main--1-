import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Phone } from "lucide-react";
import { HOURS, PICKUP_ADDRESS } from "@/components/Footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & Visit — Fraçai Nutrition · Carolina, PR" },
      {
        name: "description",
        content:
          "Visit Fraçai Nutrition in Villa Carolina, Puerto Rico. Hours, address and how to order ahead.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const mapsQuery = encodeURIComponent(PICKUP_ADDRESS);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-5xl text-primary md:text-6xl">Visit us</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Made-fresh nutrition in the heart of Villa Carolina. Order ahead and skip the line.
      </p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-3xl text-primary">Where</h2>
            <p className="mt-2 flex items-start gap-2 text-base">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" /> {PICKUP_ADDRESS}
            </p>
            <p className="mt-2 flex items-center gap-2 text-base">
              <Phone className="h-5 w-5 text-primary" />
              <a href="tel:+17875550000" className="hover:text-primary">
                (787) 555-0000
              </a>
            </p>
            <Button asChild className="mt-4 rounded-full">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            </Button>
          </div>

          <div>
            <h2 className="font-display text-3xl text-primary">
              <Clock className="mr-1 inline h-6 w-6" /> Hours
            </h2>
            <ul className="mt-3 divide-y">
              {HOURS.map((h) => (
                <li key={h.day} className="flex justify-between py-2 text-base">
                  <span className="text-muted-foreground">{h.day}</span>
                  <span className="font-semibold">{h.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border shadow-sm">
          <iframe
            title="Fraçai Nutrition location"
            src={`https://maps.google.com/maps?q=${mapsQuery}&output=embed`}
            className="h-full min-h-[400px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div className="mt-12 rounded-3xl bg-primary/5 p-8 text-center">
        <h2 className="font-display text-3xl text-primary">Ready when you are.</h2>
        <p className="mt-2 text-muted-foreground">Build your order online — it'll be ready when you arrive.</p>
        <Button asChild size="lg" className="mt-5 rounded-full px-8 h-12">
          <Link to="/menu">Order now</Link>
        </Button>
      </div>
    </div>
  );
}
