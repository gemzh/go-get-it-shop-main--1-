import { MapPin, Phone, Clock, Instagram } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const PICKUP_ADDRESS =
  "Villa Carolina Ave. Sánchez Castaño, C. Marginal Bloque 122-22, Carolina, PR 00985";

export const HOURS: { day: string; time: string }[] = [
  { day: "Monday", time: "6 AM – 6 PM" },
  { day: "Tuesday", time: "6 AM – 6 PM" },
  { day: "Wednesday", time: "6 AM – 6 PM" },
  { day: "Thursday", time: "6 AM – 6 PM" },
  { day: "Friday", time: "6 AM – 6 PM" },
  { day: "Saturday", time: "7 AM – 5 PM" },
  { day: "Sunday", time: "8 AM – 12 PM" },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="font-display text-3xl text-primary">Fraçai Nutrition</div>
          <p className="mt-2 text-sm text-muted-foreground max-w-xs">
            High-protein shakes, refreshing Mega Té, and made-fresh brunch — fueled by real ingredients.
          </p>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold hover:text-primary"
          >
            <Instagram className="h-4 w-4" />
            @fracainutrition
          </a>
        </div>

        <div>
          <h3 className="font-bold uppercase text-xs tracking-widest text-muted-foreground">
            Pickup
          </h3>
          <div className="mt-3 space-y-2 text-sm">
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
              <span>{PICKUP_ADDRESS}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <a href="tel:+17875550000" className="hover:text-primary">
                (787) 555-0000
              </a>
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-bold uppercase text-xs tracking-widest text-muted-foreground">
            <Clock className="inline h-4 w-4 mr-1" /> Hours
          </h3>
          <ul className="mt-3 space-y-1 text-sm">
            {HOURS.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span className="text-muted-foreground">{h.day}</span>
                <span className="font-semibold">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Fraçai Nutrition. All rights reserved. ·{" "}
        <Link to="/menu" className="hover:text-primary">
          Order online
        </Link>
      </div>
    </footer>
  );
}
