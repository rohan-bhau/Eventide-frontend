"use client";

import { CalendarPlus, Pencil, Ticket, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  useDeleteEventMutation,
  useGetMyEventsQuery,
} from "@/store/api/eventsApi";
import { formatPriceFromCents, type EventItem } from "@/types/event";

function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(isoDate));
}

function OrganizerEventsContent(): ReactNode {
  const { data, isLoading, isError, error, refetch } = useGetMyEventsQuery();
  const [deleteEvent, { isLoading: isDeleting }] = useDeleteEventMutation();

  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const events = data?.data.events ?? [];

  async function handleConfirmDelete(): Promise<void> {
    if (!eventToDelete) return;
    setActionError(null);

    try {
      await deleteEvent(eventToDelete.id).unwrap();
      setEventToDelete(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not delete this event."));
      setEventToDelete(null);
    }
  }

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              My Events
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Edit details, adjust capacity, or manage attendee bookings.
            </p>
          </div>
          <Link
            href="/dashboard/organizer/events/new"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Link>
        </div>

        {actionError ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load your events.")}
            onRetry={() => void refetch()}
          />
        ) : events.length === 0 ? (
          <EmptyState
            title="No events created yet"
            description="Publish your first event to start selling tickets and tracking check-ins."
            actionLabel="Create Event"
            actionHref="/dashboard/organizer/events/new"
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border-default bg-subtle text-xs font-medium text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats Booked</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {events.map((event) => {
                  const booked = event.totalSeats - event.availableSeats;
                  return (
                    <tr key={event.id} className="hover:bg-page/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-subtle">
                            {event.coverImage ? (
                              <img
                                src={event.coverImage}
                                alt={event.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-ink-muted">
                                <Ticket className="h-4 w-4" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/events/${event.slug}`}
                              className="line-clamp-1 font-medium text-ink-primary hover:text-accent"
                            >
                              {event.title}
                            </Link>
                            <p className="truncate text-xs text-ink-secondary">
                              {event.venue}, {event.city}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-secondary">
                        {formatShortDate(event.startDate)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium tabular-nums text-ink-primary">
                        {formatPriceFromCents(event.ticketPrice)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-ink-secondary">
                        <span className="font-semibold text-ink-primary">
                          {booked}
                        </span>{" "}
                        / {event.totalSeats}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={event.status} />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/dashboard/organizer/events/${event.id}/bookings`}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-border-default px-2.5 text-xs font-medium text-ink-primary hover:bg-subtle"
                          >
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            Bookings
                          </Link>
                          <Link
                            href={`/dashboard/organizer/events/${event.id}/edit`}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-border-default px-2.5 text-xs font-medium text-ink-primary hover:bg-subtle"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${event.title}`}
                            onClick={() => setEventToDelete(event)}
                            className="text-red-700 hover:bg-red-50 hover:text-red-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <ConfirmDialog
          open={eventToDelete !== null}
          title="Delete this event?"
          description={`"${eventToDelete?.title ?? ""}" will be permanently removed. Events with active paid bookings cannot be deleted.`}
          confirmLabel="Delete Event"
          isDestructive
          isPending={isDeleting}
          onCancel={() => setEventToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
  );
}

export default function OrganizerEventsPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ORGANIZER", "ADMIN"]}>
      <OrganizerEventsContent />
    </RouteGuard>
  );
}
