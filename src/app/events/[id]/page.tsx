"use client";

import {
  Calendar,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  Ticket,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useCreateCheckoutMutation } from "@/store/api/bookingsApi";
import { useGetEventByIdQuery } from "@/store/api/eventsApi";
import { useAppSelector } from "@/store/hooks";
import { EVENT_CATEGORY_LABELS, formatPriceFromCents } from "@/types/event";

function formatFullDateRange(startIso: string, endIso: string): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${formatter.format(new Date(startIso))} – ${formatter.format(new Date(endIso))}`;
}

export default function EventDetailPage(): ReactNode {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [quantity, setQuantity] = useState(1);
  const [attendeeNote, setAttendeeNote] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const eventId = params?.id ?? "";
  const { data, isLoading, isError, error, refetch } = useGetEventByIdQuery(
    eventId,
    { skip: !eventId }
  );
  const [createCheckout, { isLoading: isCreatingCheckout }] =
    useCreateCheckoutMutation();

  const event = data?.data.event;

  if (isLoading) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          <Skeleton className="h-4 w-48" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <Skeleton className="aspect-[16/9] w-full rounded-lg" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </PublicShell>
    );
  }

  if (isError) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <ErrorState
            message={getApiErrorMessage(error, "Could not load event details.")}
            onRetry={() => void refetch()}
          />
        </div>
      </PublicShell>
    );
  }

  if (!event) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Event not found"
            description="This event may have been removed or the link is incorrect."
            actionLabel="Browse Events"
            actionHref="/events"
          />
        </div>
      </PublicShell>
    );
  }

  const maxOrderSeats = Math.min(10, event.availableSeats);
  const isSoldOut = event.availableSeats === 0;
  const isPast = new Date(event.endDate).getTime() < Date.now();
  const totalCents = event.ticketPrice * quantity;
  const isFree = totalCents === 0;

  async function handleCheckout(): Promise<void> {
    if (!event) return;
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/events/${event.slug}`)}`
      );
      return;
    }

    setCheckoutError(null);

    try {
      const response = await createCheckout({
        eventId: event.id,
        quantity,
        attendeeNote: attendeeNote.trim() || undefined,
      }).unwrap();

      if (response.data.isFree) {
        router.push(`/tickets/${response.data.booking.id}`);
        return;
      }

      if (response.data.checkoutUrl) {
        window.location.assign(response.data.checkoutUrl);
      } else {
        setCheckoutError("Stripe checkout URL was not returned.");
      }
    } catch (err) {
      setCheckoutError(
        getApiErrorMessage(err, "Unable to start checkout. Please try again.")
      );
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-ink-secondary"
        >
          <Link href="/events" className="hover:text-ink-primary">
            Events
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={`/events?category=${event.category}`}
            className="hover:text-ink-primary"
          >
            {EVENT_CATEGORY_LABELS[event.category]}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate font-medium text-ink-primary">
            {event.title}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-lg border border-border-default bg-subtle">
              {event.coverImage ? (
                <img
                  src={event.coverImage}
                  alt={event.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] w-full items-center justify-center text-ink-muted">
                  <Ticket className="h-12 w-12" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-border-default bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-primary">
                  {EVENT_CATEGORY_LABELS[event.category]}
                </span>
                {event.status !== "PUBLISHED" ? (
                  <StatusBadge status={event.status} />
                ) : null}
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                {event.title}
              </h1>
            </div>

            <div className="grid gap-3 rounded-lg border border-border-default bg-surface p-4 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <p className="font-semibold text-ink-primary">Date & time</p>
                  <p className="mt-0.5 text-ink-secondary">
                    {formatFullDateRange(event.startDate, event.endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <p className="font-semibold text-ink-primary">Location</p>
                  <p className="mt-0.5 text-ink-secondary">
                    {event.venue}, {event.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <User
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <p className="font-semibold text-ink-primary">Organizer</p>
                  <p className="mt-0.5 text-ink-secondary">
                    {event.organizer.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-ink-primary">
                About this event
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                {event.description}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4">
            <Card className="sticky top-24 shadow-xs">
              <CardContent className="space-y-5 p-6">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-bold tabular-nums text-ink-primary">
                    {formatPriceFromCents(event.ticketPrice)}
                  </span>
                  <span className="text-xs text-ink-secondary">per seat</span>
                </div>

                <div className="rounded-md bg-subtle px-3 py-2 text-xs text-ink-secondary">
                  <span className="font-mono font-semibold tabular-nums text-ink-primary">
                    {event.availableSeats}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono tabular-nums">
                    {event.totalSeats}
                  </span>{" "}
                  seats available
                </div>

                {!isSoldOut && !isPast && event.status === "PUBLISHED" ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-ink-primary">
                        Tickets
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          aria-label="Decrease quantity"
                          disabled={quantity <= 1 || isCreatingCheckout}
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          aria-label="Increase quantity"
                          disabled={
                            quantity >= maxOrderSeats || isCreatingCheckout
                          }
                          onClick={() =>
                            setQuantity((q) => Math.min(maxOrderSeats, q + 1))
                          }
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="booking-note">
                        Attendee note (optional)
                      </Label>
                      <Input
                        id="booking-note"
                        maxLength={250}
                        value={attendeeNote}
                        onChange={(e) => setAttendeeNote(e.target.value)}
                        placeholder="Seating or accessibility note"
                      />
                    </div>

                    <div className="flex items-center justify-between border-t border-border-default pt-3 text-sm">
                      <span className="text-ink-secondary">
                        Total ({quantity} {quantity === 1 ? "seat" : "seats"})
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-ink-primary">
                        {formatPriceFromCents(totalCents)}
                      </span>
                    </div>

                    {checkoutError ? (
                      <div
                        role="alert"
                        className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                      >
                        {checkoutError}
                      </div>
                    ) : null}

                    <Button
                      size="lg"
                      className="w-full"
                      disabled={isCreatingCheckout}
                      onClick={() => void handleCheckout()}
                    >
                      {!user
                        ? "Sign in to book seats"
                        : isCreatingCheckout
                          ? "Redirecting..."
                          : isFree
                            ? `Reserve ${quantity} Free ${quantity === 1 ? "Seat" : "Seats"}`
                            : `Pay ${formatPriceFromCents(totalCents)} with Stripe`}
                    </Button>

                    <p className="text-center text-xs text-ink-muted">
                      {isFree
                        ? "Free seats are reserved immediately in PostgreSQL."
                        : "Seats are confirmed immediately after Stripe verifies payment."}
                    </p>
                  </>
                ) : (
                  <Button size="lg" className="w-full" disabled>
                    {isSoldOut
                      ? "Sold out"
                      : isPast
                        ? "Event has ended"
                        : "Booking unavailable"}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
