import { Mail, MapPin, ShieldCheck, Ticket } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const CATEGORY_LINKS = [
  { label: "Conferences", href: "/events?category=CONFERENCE" },
  { label: "Workshops", href: "/events?category=WORKSHOP" },
  { label: "Concerts", href: "/events?category=CONCERT" },
  { label: "Sports", href: "/events?category=SPORTS" },
  { label: "Meetups", href: "/events?category=MEETUP" },
  { label: "Exhibitions", href: "/events?category=EXHIBITION" },
];

const CITY_LINKS = [
  { label: "Dhaka", href: "/events?city=Dhaka" },
  { label: "Chattogram", href: "/events?city=Chattogram" },
  { label: "Sylhet", href: "/events?city=Sylhet" },
  { label: "Rajshahi", href: "/events?city=Rajshahi" },
];

export function Footer(): ReactNode {
  return (
    <footer className="no-print border-t border-zinc-800 bg-zinc-950 text-zinc-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Eventide</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
              Event discovery and verified ticket booking with real-time seat
              inventory, Stripe checkout, and organizer check-in tools.
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-zinc-400">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                <span>Dhaka, Bangladesh</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                <span>support@eventide.app</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Categories
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-zinc-400 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Cities
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CITY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-zinc-400 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Platform
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/events"
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  Browse All Events
                </Link>
              </li>
              <li>
                <Link
                  href="/register?role=ORGANIZER"
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  Host an Event
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-800 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Eventide. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            <span>Payments verified server-side via Stripe</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
