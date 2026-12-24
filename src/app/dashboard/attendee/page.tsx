"use client";

import { Calendar, CreditCard, Pencil, Ticket, Trash2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  useDeleteBookingMutation,
  useGetMyBookingsQuery,
  useUpdateBookingNoteMutation,
  useUpdateBookingStatusMutation,
} from "@/store/api/bookingsApi";
import { useGetAttendeeStatsQuery } from "@/store/api/statsApi";
import type { BookingItem } from "@/types/booking";
import { formatPriceFromCents } from "@/types/event";

function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(isoDate));
}

function AttendeeDashboardContent(): ReactNode {
  const { data, isLoading, isError, error, refetch } = useGetMyBookingsQuery();
  const { data: statsData, isLoading: isStatsLoading } =
    useGetAttendeeStatsQuery();
  const attendeeStats = statsData?.data.stats;
  const [updateNote, { isLoading: isSavingNote }] =
    useUpdateBookingNoteMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateBookingStatusMutation();
  const [deleteBooking, { isLoading: isDeleting }] = useDeleteBookingMutation();

  const [editingNoteBooking, setEditingNoteBooking] =
    useState<BookingItem | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [bookingToCancel, setBookingToCancel] = useState<BookingItem | null>(
    null
  );
  const [bookingToDelete, setBookingToDelete] = useState<BookingItem | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const bookings = data?.data.bookings ?? [];

  function openEditNote(booking: BookingItem): void {
    setActionError(null);
    setEditingNoteBooking(booking);
    setNoteDraft(booking.attendeeNote ?? "");
  }

  async function handleSaveNote(): Promise<void> {
    if (!editingNoteBooking) return;
    setActionError(null);
    try {
      await updateNote({
        id: editingNoteBooking.id,
        attendeeNote: noteDraft.trim() || null,
      }).unwrap();
      setEditingNoteBooking(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not update note."));
    }
  }

  async function handleConfirmCancel(): Promise<void> {
    if (!bookingToCancel) return;
    setActionError(null);
    try {
      await updateStatus({
        id: bookingToCancel.id,
        status: "CANCELLED",
      }).unwrap();
      setBookingToCancel(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not cancel booking."));
      setBookingToCancel(null);
    }
  }

  async function handleConfirmDelete(): Promise<void> {
    if (!bookingToDelete) return;
    setActionError(null);
    try {
      await deleteBooking(bookingToDelete.id).unwrap();
      setBookingToDelete(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not delete booking."));
      setBookingToDelete(null);
    }
  }

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              My Bookings
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              View ticket codes, payment statuses, printable passes, and manage
              your reservations.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Browse Events
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {isStatsLoading || !attendeeStats ? (
            <>
              <Skeleton className="h-28 w-full rounded-lg" />
              <Skeleton className="h-28 w-full rounded-lg" />
              <Skeleton className="h-28 w-full rounded-lg" />
            </>
          ) : (
            <>
              <StatCard
                label="Total Bookings"
                value={attendeeStats.totalBookings}
                subtext={`${attendeeStats.totalSeatsBooked} paid seats reserved`}
                icon={Ticket}
              />
              <StatCard
                label="Upcoming Events"
                value={attendeeStats.upcomingEvents}
                subtext="Active paid & confirmed passes"
                icon={Calendar}
              />
              <StatCard
                label="Total Spent"
                value={formatPriceFromCents(attendeeStats.totalSpent)}
                subtext="Verified via Stripe"
                icon={CreditCard}
              />
            </>
          )}
        </div>

        {actionError ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        ) : null}

        {editingNoteBooking ? (
          <div className="rounded-lg border border-accent/40 bg-accent-soft/40 p-4 space-y-3">
            <p className="text-sm font-semibold text-ink-primary">
              Edit note for {editingNoteBooking.event.title} (
              {editingNoteBooking.ticketCode})
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                maxLength={250}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Add seating or accessibility note..."
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={isSavingNote}
                  onClick={() => void handleSaveNote()}
                >
                  {isSavingNote ? "Saving..." : "Save"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isSavingNote}
                  onClick={() => setEditingNoteBooking(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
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
            message={getApiErrorMessage(error, "Could not load your bookings.")}
            onRetry={() => void refetch()}
          />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="Browse upcoming events to reserve your first seats and receive a printable ticket."
            actionLabel="Browse Events"
            actionHref="/events"
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border-default bg-subtle text-xs font-medium text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Ticket Code</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Qty & Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {bookings.map((booking) => {
                  const isBeforeStart =
                    new Date(booking.event.startDate).getTime() > Date.now();
                  const canCancel =
                    (booking.status === "PENDING" || booking.status === "PAID") &&
                    isBeforeStart;
                  const canDelete =
                    booking.status === "PENDING" &&
                    booking.paymentStatus === "UNPAID";
                  const canEditNote =
                    booking.status !== "CANCELLED" &&
                    booking.status !== "CHECKED_IN";

                  return (
                    <tr key={booking.id} className="hover:bg-page/60">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-ink-primary">
                        {booking.ticketCode}
                      </td>

                      <td className="px-4 py-3.5">
                        <Link
                          href={`/events/${booking.event.slug}`}
                          className="font-medium text-ink-primary hover:text-accent"
                        >
                          {booking.event.title}
                        </Link>
                        <p className="text-xs text-ink-secondary">
                          {formatShortDate(booking.event.startDate)} ·{" "}
                          {booking.event.city}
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
                          <Link
                            href={`/tickets/${booking.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-border-default px-2.5 text-xs font-medium text-ink-primary hover:bg-subtle"
                          >
                            <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                            Pass
                          </Link>

                          {canEditNote ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label="Edit attendee note"
                              onClick={() => openEditNote(booking)}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          ) : null}

                          {canCancel ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label="Cancel booking"
                              onClick={() => setBookingToCancel(booking)}
                              className="text-red-700 hover:bg-red-50 hover:text-red-800"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Cancel
                            </Button>
                          ) : null}

                          {canDelete ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label="Delete unpaid pending booking"
                              onClick={() => setBookingToDelete(booking)}
                              className="text-red-700 hover:bg-red-50 hover:text-red-800"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          ) : null}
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
          open={bookingToCancel !== null}
          title="Cancel this booking?"
          description={`Cancelling ticket ${bookingToCancel?.ticketCode ?? ""} will release ${bookingToCancel?.quantity ?? 0} seat(s) back to the event inventory.`}
          confirmLabel="Cancel Booking"
          isDestructive
          isPending={isUpdatingStatus}
          onCancel={() => setBookingToCancel(null)}
          onConfirm={() => void handleConfirmCancel()}
        />

        <ConfirmDialog
          open={bookingToDelete !== null}
          title="Delete unpaid pending booking?"
          description={`Remove unpaid checkout attempt ${bookingToDelete?.ticketCode ?? ""} from your booking history.`}
          confirmLabel="Delete"
          isDestructive
          isPending={isDeleting}
          onCancel={() => setBookingToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
  );
}

export default function AttendeeDashboardPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ATTENDEE", "ORGANIZER", "ADMIN"]}>
      <AttendeeDashboardContent />
    </RouteGuard>
  );
}
