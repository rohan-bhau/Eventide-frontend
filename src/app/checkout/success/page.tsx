"use client";

import { CheckCircle2, Ticket } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { PublicShell } from "@/components/layout/public-shell";
import { ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useVerifyPaymentSessionMutation } from "@/store/api/bookingsApi";
import type { BookingItem } from "@/types/booking";
import { formatPriceFromCents } from "@/types/event";

function CheckoutSuccessContent(): ReactNode {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const hasTriggeredRef = useRef(false);

  const [verifySession, { isLoading }] = useVerifyPaymentSessionMutation();
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  async function runVerification(id: string): Promise<void> {
    setVerifyError(null);
    try {
      const response = await verifySession({ sessionId: id }).unwrap();
      setBooking(response.data.booking);
    } catch (err) {
      setVerifyError(
        getApiErrorMessage(err, "Could not verify your Stripe payment.")
      );
    }
  }

  useEffect(() => {
    if (!sessionId || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    void runVerification(sessionId);
  }, [sessionId]);

  if (!sessionId) {
    return (
      <ErrorState
        title="Missing payment session"
        message="No Stripe checkout session was provided in the URL."
      />
    );
  }

  if (isLoading || (!booking && !verifyError)) {
    return (
      <Card>
        <CardContent className="space-y-4 p-8">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72" />
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (verifyError || !booking) {
    return (
      <ErrorState
        title="Payment verification failed"
        message={verifyError ?? "Unable to confirm your booking."}
        onRetry={() => void runVerification(sessionId)}
      />
    );
  }

  return (
    <Card>
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-ink-primary">
              Payment verified and seats reserved
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Your Stripe payment was confirmed on the server and your ticket is
              ready.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-border-default bg-page p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-ink-muted">Ticket code</p>
              <p className="font-mono text-lg font-bold text-ink-primary">
                {booking.ticketCode}
              </p>
            </div>
            <StatusBadge status={booking.paymentStatus} />
          </div>

          <div className="border-t border-border-default pt-3 text-sm space-y-1">
            <p className="font-semibold text-ink-primary">
              {booking.event.title}
            </p>
            <p className="text-xs text-ink-secondary">
              {booking.event.venue}, {booking.event.city}
            </p>
            <p className="pt-1 font-mono text-xs text-ink-secondary">
              {booking.quantity} {booking.quantity === 1 ? "seat" : "seats"} ·{" "}
              <span className="font-semibold text-ink-primary">
                {formatPriceFromCents(booking.totalAmount)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/tickets/${booking.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover"
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            View Ticket Receipt
          </Link>
          <Link
            href="/dashboard/attendee"
            className="inline-flex h-10 items-center rounded-md border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary hover:bg-subtle"
          >
            Go to My Bookings
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CheckoutSuccessPage(): ReactNode {
  return (
    <PublicShell>
      <RouteGuard>
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-lg" />}>
            <CheckoutSuccessContent />
          </Suspense>
        </div>
      </RouteGuard>
    </PublicShell>
  );
}
