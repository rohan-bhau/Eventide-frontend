"use client";

import { ChevronLeft, ChevronRight, Pencil, Search, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useGetAdminEventsQuery } from "@/store/api/adminApi";
import { useDeleteEventMutation } from "@/store/api/eventsApi";
import { formatPriceFromCents, type EventItem } from "@/types/event";

function AdminEventsContent(): ReactNode {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useGetAdminEventsQuery({
    q: searchQuery || undefined,
    page,
  });
  const [deleteEvent, { isLoading: isDeleting }] = useDeleteEventMutation();

  const events = data?.data.events ?? [];
  const meta = data?.meta;

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSearchQuery(searchInput.trim());
    setPage(1);
  }

  async function handleConfirmDelete(): Promise<void> {
    if (!eventToDelete) return;
    setActionError(null);
    try {
      await deleteEvent(eventToDelete.id).unwrap();
      setEventToDelete(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not delete event."));
      setEventToDelete(null);
    }
  }

  return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
            All Platform Events
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Moderate events across all organizers, review bookings, or remove
            listings.
          </p>
        </div>

        {actionError ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        ) : null}

        <form onSubmit={handleSearch} className="flex max-w-md gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <label htmlFor="admin-event-search" className="sr-only">
              Search events
            </label>
            <Input
              id="admin-event-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, city, or organizer..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load events.")}
            onRetry={() => void refetch()}
          />
        ) : events.length === 0 ? (
          <EmptyState
            title="No events found"
            description="No events match your search query."
          />
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-border-default bg-subtle text-xs font-medium text-ink-secondary">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Organizer</th>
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
                          <Link
                            href={`/events/${event.slug}`}
                            className="font-medium text-ink-primary hover:text-accent"
                          >
                            {event.title}
                          </Link>
                          <p className="text-xs text-ink-secondary">
                            {event.city}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          {event.organizer.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium tabular-nums">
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

            {meta && meta.totalPages > 1 ? (
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                <span className="font-mono text-xs text-ink-secondary">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ) : null}
          </>
        )}

        <ConfirmDialog
          open={eventToDelete !== null}
          title="Delete this event?"
          description={`Remove "${eventToDelete?.title ?? ""}" from the platform. Events with active paid bookings cannot be deleted.`}
          confirmLabel="Delete Event"
          isDestructive
          isPending={isDeleting}
          onCancel={() => setEventToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
  );
}

export default function AdminEventsPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <AdminEventsContent />
    </RouteGuard>
  );
}
