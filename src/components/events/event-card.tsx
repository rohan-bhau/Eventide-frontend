import { Calendar, MapPin, Ticket } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EVENT_CATEGORY_LABELS,
  formatPriceFromCents,
  type EventItem,
} from "@/types/event";

function formatEventDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

export function EventCard({ event }: { event: EventItem }): ReactNode {
  const isSoldOut = event.availableSeats === 0;

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-subtle">
        {event.coverImage ? (
          <img
            src={event.coverImage}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-muted">
            <Ticket className="h-8 w-8" aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-md border border-border-default bg-surface/95 px-2 py-0.5 text-xs font-medium text-ink-primary">
          {EVENT_CATEGORY_LABELS[event.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          <span>{formatEventDate(event.startDate)}</span>
        </p>

        <h3 className="mt-2 line-clamp-2 text-base font-semibold text-ink-primary group-hover:text-accent transition-colors">
          {event.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-secondary">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
          <span className="truncate">
            {event.venue}, {event.city}
          </span>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-border-default pt-3">
            <span className="font-mono text-sm font-semibold tabular-nums text-ink-primary">
              {formatPriceFromCents(event.ticketPrice)}
            </span>
            <span
              className={
                isSoldOut
                  ? "text-xs font-medium text-red-700"
                  : event.availableSeats <= 5
                    ? "text-xs font-medium text-amber-800"
                    : "text-xs text-ink-secondary"
              }
            >
              {isSoldOut ? "Sold out" : `${event.availableSeats} seats left`}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function EventCardSkeleton(): ReactNode {
  return (
    <div className="overflow-hidden rounded-lg border border-border-default bg-surface">
      <Skeleton className="aspect-[16/9] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3.5 w-2/3" />
        <div className="flex items-center justify-between border-t border-border-default pt-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      </div>
    </div>
  );
}
