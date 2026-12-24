"use client";

import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { RevenueBarChart } from "@/components/dashboard/revenue-bar-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/state-views";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useGetOrganizerStatsQuery } from "@/store/api/statsApi";
import { formatPriceFromCents } from "@/types/event";

function OrganizerDashboardContent(): ReactNode {
  const { data, isLoading, isError, error, refetch } =
    useGetOrganizerStatsQuery();

  const stats = data?.data.stats;

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              Organizer Overview
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Real-time ticket sales, published events, and confirmed revenue.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/organizer/events"
              className="inline-flex h-10 items-center rounded-md border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              My Events
            </Link>
            <Link
              href="/dashboard/organizer/events/new"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Create Event
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-72 w-full rounded-lg" />
          </div>
        ) : isError || !stats ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load organizer stats.")}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Published Events"
                value={stats.publishedEvents}
                subtext={`${stats.totalEvents} total created`}
                icon={CheckCircle2}
              />
              <StatCard
                label="Total Events"
                value={stats.totalEvents}
                subtext="Drafts & live listings"
                icon={Calendar}
              />
              <StatCard
                label="Tickets Sold"
                value={stats.ticketsSold}
                subtext="Verified paid seats"
                icon={Ticket}
              />
              <StatCard
                label="Confirmed Revenue"
                value={formatPriceFromCents(stats.totalRevenue)}
                subtext="Paid bookings total"
                icon={CreditCard}
              />
            </div>

            <RevenueBarChart
              title="Revenue by Event (USD)"
              subtitle="Confirmed Stripe revenue across your latest 6 events"
              data={stats.revenueByEvent}
              emptyMessage="Revenue chart populates automatically once attendees book paid tickets."
            />
          </>
        )}
      </div>
  );
}

export default function OrganizerDashboardPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ORGANIZER", "ADMIN"]}>
      <OrganizerDashboardContent />
    </RouteGuard>
  );
}
