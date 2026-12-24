"use client";

import { ArrowLeft, CheckCircle2, TicketCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { cn } from "@/lib/cn";
import {
  useGetEventBookingsQuery,
  useUpdateBookingStatusMutation,
} from "@/store/api/bookingsApi";
import { useGetEventByIdQuery } from "@/store/api/eventsApi";
import { useAppSelector } from "@/store/hooks";
import type { BookingItem, BookingStatus } from "@/types/booking";
import { formatPriceFromCents } from "@/types/event";

const STATUS_FILTERS: Array<BookingStatus | "ALL"> = [
  "ALL",
  "PAID",
  "CONFIRMED",
  "CHECKED_IN",
  "PENDING",
  "CANCELLED",
];

function OrganizerEventBookingsContent(): ReactNode {
  const params = useParams<{ id: string }>();
  const eventId = params?.id ?? "";
  const user = useAppSelector((state) => state.auth.user);
  const eventsBackHref =
    user?.role === "ADMIN"
      ? "/dashboard/admin/events"
      : "/dashboard/organizer/events";
  const eventsBackLabel =
    user?.role === "ADMIN" ? "Back to All Events" : "Back to My Events";

  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");
  const [bookingToCancel, setBookingToCancel] = useState<BookingItem | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: eventData } = useGetEventByIdQuery(eventId, { skip: !eventId });
  const { data, isLoading, isError, error, refetch } = useGetEventBookingsQuery(
    eventId,
    { skip: !eventId }
  );
  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateBookingStatusMutation();

  const event = eventData?.data.event;
  const allBookings = data?.data.bookings ?? [];
  const filteredBookings =
    statusFilter === "ALL"
      ? allBookings
      : allBookings.filter((b) => b.status === statusFilter);

  async function handleStatusChange(
    bookingId: string,
    status: "CONFIRMED" | "CHECKED_IN" | "CANCELLED"
  ): Promise<void> {
    setActionError(null);
    try {
      await updateStatus({ id: bookingId, status }).unwrap();
      setBookingToCancel(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not update booking status."));
      setBookingToCancel(null);
    }
  }

  return (
      <div className="space-y-6">
        <div>
          <Link
            href={eventsBackHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {eventsBackLabel}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink-primary">
            {event ? `${event.title} — Bookings` : "Event Bookings"}
          </h1>
          {event ? (
            <p className="mt-1 text-sm text-ink-secondary">
              {event.totalSeats - event.availableSeats} of {event.totalSeats}{" "}
              seats booked · Confirm paid passes and check in attendees at the
              door.
            </p>
          ) : null}
        </div>

        {actionError ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                statusFilter === filter
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border-default bg-surface text-ink-secondary hover:text-ink-primary"
              )}
            >
              {filter === "ALL"
                ? `All (${allBookings.length})`
                : filter.replace("_", " ")}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load event bookings.")}
            onRetry={() => void refetch()}
          />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            title="No bookings match this filter"
            description="Paid attendee reservations for this event will appear here automatically."
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border-default bg-subtle text-xs font-medium text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Attendee</th>
                  <th className="px-4 py-3">Seats & Paid</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-page/60">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-ink-primary">
                      {booking.ticketCode}
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink-primary">
                        {booking.attendee.name}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {booking.attendee.email}
                      </p>
                      {booking.attendeeNote ? (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Note: {booking.attendeeNote}
                        </p>
                      ) : null}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums">
                      <p className="font-semibold text-ink-primary">
                        {formatPriceFromCents(booking.totalAmount)}
                      </p>
                      <p className="text-ink-secondary">
                        {booking.quantity}{" "}
                        {booking.quantity === 1 ? "seat" : "seats"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={booking.paymentStatus} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={booking.status} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {booking.status === "PAID" ? (
                          <Button
                            size="sm"
                            disabled={isUpdating}
                            onClick={() =>
                              void handleStatusChange(booking.id, "CONFIRMED")
                            }
                          >
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Confirm
                          </Button>
                        ) : null}

                        {booking.status === "CONFIRMED" ? (
                          <Button
                            size="sm"
                            disabled={isUpdating}
                            onClick={() =>
                              void handleStatusChange(booking.id, "CHECKED_IN")
                            }
                          >
                            <TicketCheck
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Check In
                          </Button>
                        ) : null}

                        {booking.status === "PENDING" ||
                        booking.status === "PAID" ||
                        booking.status === "CONFIRMED" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isUpdating}
                            onClick={() => setBookingToCancel(booking)}
                            className="text-red-700 hover:bg-red-50 hover:text-red-800"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Cancel
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <ConfirmDialog
          open={bookingToCancel !== null}
          title="Cancel attendee booking?"
          description={`Cancelling ticket ${bookingToCancel?.ticketCode ?? ""} for ${bookingToCancel?.attendee.name ?? ""} will restore ${bookingToCancel?.quantity ?? 0} seat(s) to available inventory.`}
          confirmLabel="Cancel Booking"
          isDestructive
          isPending={isUpdating}
          onCancel={() => setBookingToCancel(null)}
          onConfirm={() => {
            if (bookingToCancel) {
              void handleStatusChange(bookingToCancel.id, "CANCELLED");
            }
          }}
        />
      </div>
  );
}

export default function OrganizerEventBookingsPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ORGANIZER", "ADMIN"]}>
      <OrganizerEventBookingsContent />
    </RouteGuard>
  );
}
