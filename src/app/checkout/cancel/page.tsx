"use client";

import { ArrowLeft, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { Card, CardContent } from "@/components/ui/card";

function CheckoutCancelContent(): ReactNode {
  const searchParams = useSearchParams();
  const eventSlug = searchParams.get("event");

  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <XCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink-primary">
            Payment cancelled
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            You cancelled Stripe checkout. No payment was charged and no seats
            were deducted.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href={eventSlug ? `/events/${eventSlug}` : "/events"}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {eventSlug ? "Return to Event" : "Browse Events"}
          </Link>
          <Link
            href="/dashboard/attendee"
            className="inline-flex h-10 items-center rounded-md border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary hover:bg-subtle"
          >
            My Bookings
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CheckoutCancelPage(): ReactNode {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <Suspense fallback={null}>
          <CheckoutCancelContent />
        </Suspense>
      </div>
    </PublicShell>
  );
}
