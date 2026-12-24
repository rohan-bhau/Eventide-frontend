"use client";

import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Lock,
  MapPin,
  Printer,
  Search,
  ShieldCheck,
  Ticket,
  TicketCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  EventCard,
  EventCardSkeleton,
} from "@/components/events/event-card";
import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { EVENT_CATEGORIES } from "@/schemas/event.schema";
import { useGetEventsQuery } from "@/store/api/eventsApi";
import { useAppSelector } from "@/store/hooks";
import {
  EVENT_CATEGORY_LABELS,
  formatPriceFromCents,
  type EventCategory,
} from "@/types/event";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80";

const ORGANIZER_IMAGE =
  "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80";

const CATEGORY_CARDS: Record<EventCategory, { hint: string; image: string }> = {
  CONFERENCE: {
    hint: "Tech talks & summits",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
  },
  WORKSHOP: {
    hint: "Hands-on labs",
    image:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
  },
  CONCERT: {
    hint: "Live music nights",
    image:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80",
  },
  SPORTS: {
    hint: "Races & tournaments",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
  },
  MEETUP: {
    hint: "Local communities",
    image:
      "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80",
  },
  EXHIBITION: {
    hint: "Art & photography",
    image:
      "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80",
  },
};

const CITIES = [
  { name: "Dhaka", note: "Summits, concerts & expos" },
  { name: "Chattogram", note: "Founder meetups & labs" },
  { name: "Sylhet", note: "Marathons & live folk" },
  { name: "Rajshahi", note: "Developer community days" },
];

const TRUST_HIGHLIGHTS = [
  {
    icon: Lock,
    title: "Atomic Seat Locking",
    description: "Database transactions prevent overselling when seats run low.",
  },
  {
    icon: ShieldCheck,
    title: "Server-Verified Payments",
    description: "Every Stripe checkout is confirmed server-side before issuing passes.",
  },
  {
    icon: Printer,
    title: "Printable Ticket Receipts",
    description: "Every booking includes a unique code and print-ready pass.",
  },
  {
    icon: CalendarPlus,
    title: "Built-In Organizer Tools",
    description: "Manage capacity, approve bookings, and check attendees in.",
  },
];

const FAQ_ITEMS = [
  {
    question: "How does Eventide prevent double-booking or overselling?",
    answer:
      "When Stripe confirms a payment, the server runs a PostgreSQL transaction that checks available seats and deducts your ticket quantity atomically. If the last seat is taken simultaneously, the extra order is blocked instead of overselling.",
  },
  {
    question: "When is my ticket confirmed after paying with Stripe?",
    answer:
      "Your booking moves from Pending to Paid as soon as the backend verifies the Stripe session or webhook signature. Your unique ticket code and printable receipt appear immediately on the confirmation page and in your Attendee dashboard.",
  },
  {
    question: "Can I cancel a booking if my plans change?",
    answer:
      "Yes. Attendees can cancel eligible bookings before the event start time directly from the Attendee dashboard. Cancelling a paid booking automatically restores those seats back to the event inventory.",
  },
  {
    question: "How do I publish and manage my own events?",
    answer:
      "Create an account with the Organizer role selected (or ask an Admin to update your role). From the Organizer dashboard you can upload cover images, set pricing and capacity, edit event details, and confirm or check in attendees.",
  },
  {
    question: "Can I sign in with Google instead of a password?",
    answer:
      "Yes. Both email/password authentication and Google sign-in are supported. Google identity tokens are verified server-side and linked automatically if you already have an account with the same verified email.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Ticket,
    title: "Choose your event & seats",
    description:
      "Filter by city, category, or price and inspect real-time remaining seats before booking.",
  },
  {
    step: "02",
    icon: CreditCard,
    title: "Complete Stripe checkout",
    description:
      "Payments are verified server-side and seats are reserved atomically in PostgreSQL.",
  },
  {
    step: "03",
    icon: TicketCheck,
    title: "Arrive with your pass",
    description:
      "Open your unique ticket code and printable receipt anytime inside your attendee dashboard.",
  },
];

function formatEventDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

export default function HomePage(): ReactNode {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const { data, isLoading, isError, error, refetch } = useGetEventsQuery({
    limit: 6,
    sort: "date_asc",
  });

  const events = data?.data.events ?? [];
  const featuredEvent = events[0];
  const hostHref =
    user && (user.role === "ORGANIZER" || user.role === "ADMIN")
      ? "/dashboard/organizer/events/new"
      : "/register?role=ORGANIZER";

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    const query = params.toString();
    router.push(query ? `/events?${query}` : "/events");
  }

  return (
    <PublicShell>
      <section className="relative overflow-hidden bg-zinc-950 text-white">
        <img
          src={HERO_IMAGE}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/55"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-zinc-100">
              <Ticket className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
              <span>Live Event Discovery & Verified Ticketing</span>
            </p>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Book seats to live concerts, workshops, and tech summits.
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              Find upcoming events across Bangladesh with live seat capacity,
              server-verified Stripe payments, and instant printable passes.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex flex-col gap-2 rounded-lg bg-surface p-2 text-ink-primary shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <label htmlFor="home-search" className="sr-only">
                  Search events by title, venue, or city
                </label>
                <Input
                  id="home-search"
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search by event name, venue, or city..."
                  className="h-11 border-transparent bg-transparent pl-9"
                />
              </div>

              <label htmlFor="home-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="home-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-11 rounded-md border border-border-default bg-page px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-44"
              >
                <option value="">All categories</option>
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {EVENT_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>

              <Button type="submit" size="lg" className="h-11 px-6">
                Search Events
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <Link
                href="/events"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 font-medium text-zinc-950 transition-colors hover:bg-zinc-100"
              >
                Explore All Events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={hostHref}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-white/25 bg-white/10 px-5 font-medium text-white transition-colors hover:bg-white/15"
              >
                <CalendarPlus className="h-4 w-4 text-teal-400" aria-hidden="true" />
                Host an Event
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border-default bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {TRUST_HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-primary">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Jump straight to the type of event you want to attend.
            </p>
          </div>
          <Link
            href="/events"
            className="hidden items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover sm:inline-flex"
          >
            All categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {EVENT_CATEGORIES.map((category) => {
            const meta = CATEGORY_CARDS[category];
            return (
              <Link
                key={category}
                href={`/events?category=${category}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-lg border border-border-default bg-zinc-900 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <img
                  src={meta.image}
                  alt={EVENT_CATEGORY_LABELS[category]}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent"
                />
                <div className="relative">
                  <p className="text-sm font-semibold text-white">
                    {EVENT_CATEGORY_LABELS[category]}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-300">{meta.hint}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {isLoading ? (
        <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="grid overflow-hidden rounded-xl border border-border-default bg-surface lg:grid-cols-12">
            <Skeleton className="aspect-[16/10] w-full rounded-none lg:col-span-6 lg:aspect-auto lg:min-h-[300px]" />
            <div className="space-y-4 p-6 lg:col-span-6 lg:p-8">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-7 w-4/5" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
        </section>
      ) : featuredEvent ? (
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <div className="grid overflow-hidden rounded-xl border border-border-default bg-surface lg:grid-cols-12">
            <div className="relative aspect-[16/10] bg-subtle lg:col-span-6 lg:aspect-auto">
              {featuredEvent.coverImage ? (
                <img
                  src={featuredEvent.coverImage}
                  alt={featuredEvent.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center text-ink-muted">
                  <Ticket className="h-10 w-10" aria-hidden="true" />
                </div>
              )}
              <span className="absolute left-4 top-4 rounded-md bg-zinc-950/85 px-2.5 py-1 text-xs font-medium text-white">
                Featured Next Event
              </span>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{formatEventDate(featuredEvent.startDate)}</span>
                </p>

                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-ink-primary">
                  {featuredEvent.title}
                </h2>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-secondary">
                  <MapPin className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span>
                    {featuredEvent.venue}, {featuredEvent.city}
                  </span>
                </p>

                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                  {featuredEvent.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border-default pt-5">
                <div>
                  <p className="font-mono text-xl font-bold tabular-nums text-ink-primary">
                    {formatPriceFromCents(featuredEvent.ticketPrice)}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {featuredEvent.availableSeats} of {featuredEvent.totalSeats}{" "}
                    seats remaining
                  </p>
                </div>

                <Link
                  href={`/events/${featuredEvent.slug}`}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  Reserve Seats
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
              Upcoming Events
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Real-time seat availability directly from organizers.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <EventCardSkeleton key={index} />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              message={getApiErrorMessage(error, "Could not load upcoming events.")}
              onRetry={() => void refetch()}
            />
          ) : events.length === 0 ? (
            <EmptyState
              title="No published events yet"
              description="Organizers have not published any events yet. Create an organizer account to host the first one."
              actionLabel="Host an Event"
              actionHref={hostHref}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-border-default bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
            Explore by City
          </h2>
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {CITIES.map((city) => (
              <Link
                key={city.name}
                href={`/events?city=${encodeURIComponent(city.name)}`}
                className="group flex items-center justify-between rounded-lg border border-border-default bg-page p-4 transition-colors hover:border-accent"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-primary group-hover:text-accent">
                    {city.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">{city.note}</p>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border-default bg-page">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
            How Eventide Works
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
              <div
                key={step}
                className="rounded-lg border border-border-default bg-surface p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-soft text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-ink-muted">
                    {step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink-primary">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border-default bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Clear answers about ticket booking, seat availability, and hosting
              events.
            </p>
          </div>

          <div className="mt-8 divide-y divide-border-default rounded-lg border border-border-default bg-page">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink-primary hover:bg-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="px-5 pb-4 text-sm leading-relaxed text-ink-secondary">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6">
        <div className="grid overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-white lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
              For Event Organizers
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Publish events and track every seat from one dashboard.
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                <span>Atomic seat inventory prevents overselling under concurrent bookings.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                <span>Server-verified Stripe payments with real-time revenue breakdown.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                <span>One-click booking confirmation and venue check-in status controls.</span>
              </li>
            </ul>
            <div className="mt-7">
              <Link
                href={hostHref}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                Host an Event
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:col-span-5 lg:block">
            <img
              src={ORGANIZER_IMAGE}
              alt="Event venue and stage"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
