"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useGetAdminPaymentsQuery } from "@/store/api/adminApi";
import type { PaymentStatus } from "@/types/booking";
import { formatPriceFromCents } from "@/types/event";

function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

function AdminPaymentsContent(): ReactNode {
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "">("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useGetAdminPaymentsQuery(
    { paymentStatus: statusFilter || undefined, page }
  );

  const payments = data?.data.payments ?? [];
  const summary = data?.data.summary;
  const meta = data?.meta;

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              Payments Ledger
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Complete platform-wide audit of Stripe checkout bookings and
              payment statuses.
            </p>
          </div>

          <label htmlFor="admin-payment-filter" className="sr-only">
            Filter by payment status
          </label>
          <select
            id="admin-payment-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as PaymentStatus | "");
              setPage(1);
            }}
            className="h-10 rounded-md border border-border-default bg-surface px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option value="">All payment statuses</option>
            <option value="PAID">Paid</option>
            <option value="UNPAID">Unpaid</option>
            <option value="REFUNDED">Refunded</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>

        {summary ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="p-5">
                <p className="text-xs font-medium text-ink-secondary">
                  Confirmed Platform Revenue
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink-primary">
                  {formatPriceFromCents(summary.totalConfirmedRevenue)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs font-medium text-ink-secondary">
                  Paid Bookings Count
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink-primary">
                  {summary.paidBookingsCount}
                </p>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load payments.")}
            onRetry={() => void refetch()}
          />
        ) : payments.length === 0 ? (
          <EmptyState
            title="No payment records yet"
            description="Completed and pending Stripe ticket checkouts will appear here."
          />
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-border-default bg-subtle text-xs font-medium text-ink-secondary">
                  <tr>
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Attendee</th>
                    <th className="px-4 py-3">Event & Organizer</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Booking</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-page/60">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-ink-primary">
                        <Link
                          href={`/tickets/${payment.id}`}
                          className="hover:text-accent"
                        >
                          {payment.ticketCode}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-ink-primary">
                          {payment.attendee.name}
                        </p>
                        <p className="text-xs text-ink-secondary">
                          {payment.attendee.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/events/${payment.event.slug}`}
                          className="font-medium text-ink-primary hover:text-accent"
                        >
                          {payment.event.title}
                        </Link>
                        <p className="text-xs text-ink-secondary">
                          by {payment.event.organizer.name}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums">
                        <p className="font-semibold text-ink-primary">
                          {formatPriceFromCents(payment.totalAmount)}
                        </p>
                        <p className="text-ink-secondary">
                          {payment.quantity} seat(s)
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={payment.paymentStatus} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={payment.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-secondary">
                        {formatShortDate(payment.paidAt ?? payment.createdAt)}
                      </td>
                    </tr>
                  ))}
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
      </div>
  );
}

export default function AdminPaymentsPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <AdminPaymentsContent />
    </RouteGuard>
  );
}
