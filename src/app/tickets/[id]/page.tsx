"use client";

import { ArrowLeft, Calendar, MapPin, Printer, Ticket, User } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useGetBookingByIdQuery } from "@/store/api/bookingsApi";
import { useAppSelector } from "@/store/hooks";
import { EVENT_CATEGORY_LABELS, formatPriceFromCents } from "@/types/event";

function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

function TicketReceiptContent(): ReactNode {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id ?? "";
  const user = useAppSelector((state) => state.auth.user);
  const backHref =
    user?.role === "ADMIN" ? "/dashboard/admin/payments" : "/dashboard/attendee";
  const backLabel =
    user?.role === "ADMIN" ? "Back to Payments Ledger" : "Back to My Bookings";

  const { data, isLoading, isError, error, refetch } = useGetBookingByIdQuery(
    bookingId,
    { skip: !bookingId }
  );

  const booking = data?.data.booking;

  return (
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
          <div className="no-print mb-6 flex items-center justify-between gap-3">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {backLabel}
            </Link>
            {booking ? (
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print / Save PDF
              </Button>
            ) : null}
          </div>

          {isLoading ? (
            <Skeleton className="h-96 w-full rounded-lg" />
          ) : isError ? (
            <ErrorState
              message={getApiErrorMessage(error, "Could not load ticket receipt.")}
              onRetry={() => void refetch()}
            />
          ) : !booking ? (
            <EmptyState
              title="Ticket not found"
              description="This ticket does not exist or you do not have access to view it."
              actionLabel={backLabel}
              actionHref={backHref}
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-default bg-zinc-950 px-6 py-5 text-white">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-zinc-400">Eventide Entry Pass</p>
                    <p className="font-mono text-lg font-bold tracking-wider">
                      {booking.ticketCode}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={booking.paymentStatus} />
                  <StatusBadge status={booking.status} />
                </div>
              </div>

              <CardContent className="space-y-6 p-6">
                <div>
                  <span className="rounded border border-border-default bg-subtle px-2 py-0.5 text-xs font-medium text-ink-secondary">
                    {EVENT_CATEGORY_LABELS[booking.event.category]}
                  </span>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink-primary">
                    {booking.event.title}
                  </h1>
                </div>

                <div className="grid gap-4 rounded-lg border border-border-default bg-page p-4 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 text-sm">
                    <Calendar
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-ink-primary">
                        Event Date
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {formatDateTime(booking.event.startDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 text-sm">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-ink-primary">
                        Venue
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {booking.event.venue}, {booking.event.city}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 text-sm">
                    <User
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-ink-primary">
                        Attendee
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {booking.attendee.name} ({booking.attendee.email})
                      </p>
                    </div>
                  </div>

                  <div className="text-sm">
                    <p className="text-xs font-semibold text-ink-primary">
                      Booked On
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {formatDateTime(booking.createdAt)}
                    </p>
                  </div>
                </div>

                {booking.attendeeNote ? (
                  <div className="rounded-md border border-border-default bg-subtle/50 px-4 py-3 text-xs">
                    <p className="font-semibold text-ink-primary">Attendee Note</p>
                    <p className="mt-1 text-ink-secondary">
                      {booking.attendeeNote}
                    </p>
                  </div>
                ) : null}

                <div className="space-y-2 border-t border-border-default pt-4 text-sm">
                  <div className="flex justify-between text-ink-secondary">
                    <span>
                      Tickets ({booking.quantity} ×{" "}
                      {formatPriceFromCents(booking.unitPrice)})
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatPriceFromCents(booking.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border-default pt-2 font-semibold text-ink-primary">
                    <span>Total Paid</span>
                    <span className="font-mono tabular-nums">
                      {formatPriceFromCents(booking.totalAmount)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
  );
}

export default function TicketReceiptPage(): ReactNode {
  return (
    <PublicShell>
      <RouteGuard>
        <TicketReceiptContent />
      </RouteGuard>
    </PublicShell>
  );
}
