"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState } from "@/components/shared/state-views";

export default function OrganizerDashboardPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ORGANIZER", "ADMIN"]}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              Organizer Dashboard
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Publish events, monitor ticket sales, and confirm attendee check-ins.
            </p>
          </div>
          <Link
            href="/dashboard/organizer/events/new"
            className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Create Event
          </Link>
        </div>

        <EmptyState
          title="Ready to publish your first event"
          description="Create an event with seat capacity and pricing to start accepting Stripe bookings."
          actionLabel="Create Event"
          actionHref="/dashboard/organizer/events/new"
        />
      </div>
    </RouteGuard>
  );
}
