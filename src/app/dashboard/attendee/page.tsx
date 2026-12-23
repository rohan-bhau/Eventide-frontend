"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState } from "@/components/shared/state-views";

export default function AttendeeDashboardPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ATTENDEE", "ORGANIZER", "ADMIN"]}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              Attendee Dashboard
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Track your booked tickets, payment status, and printable receipts.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Browse Events
          </Link>
        </div>

        <EmptyState
          title="Bookings appear here once checkout is enabled"
          description="Browse upcoming events to reserve seats and receive printable tickets."
          actionLabel="Explore Events"
          actionHref="/events"
        />
      </div>
    </RouteGuard>
  );
}
