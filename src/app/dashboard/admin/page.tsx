"use client";

import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  CreditCard,
  Ticket,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { RevenueBarChart } from "@/components/dashboard/revenue-bar-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/state-views";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import { useGetAdminStatsQuery } from "@/store/api/statsApi";
import { formatPriceFromCents } from "@/types/event";

const QUICK_LINKS = [
  {
    href: "/dashboard/admin/users",
    icon: Users,
    title: "Manage Users",
    description: "Assign roles and block or unblock accounts",
  },
  {
    href: "/dashboard/admin/events",
    icon: Calendar,
    title: "All Events",
    description: "Review, edit, or moderate organizer listings",
  },
  {
    href: "/dashboard/admin/payments",
    icon: CreditCard,
    title: "Payments Ledger",
    description: "Audit verified Stripe transactions and refunds",
  },
];

function AdminDashboardContent(): ReactNode {
  const { data, isLoading, isError, error, refetch } = useGetAdminStatsQuery();

  const stats = data?.data.stats;

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
              Admin Overview
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Platform-wide accounts, published events, and verified Stripe
              payments.
            </p>
          </div>
          <Link
            href="/dashboard/organizer/events/new"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Link>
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
            message={getApiErrorMessage(error, "Could not load platform stats.")}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Total Users"
                value={stats.totalUsers}
                subtext={`${stats.blockedUsers} blocked`}
                icon={Users}
              />
              <StatCard
                label="Total Events"
                value={stats.totalEvents}
                subtext="Across all organizers"
                icon={Calendar}
              />
              <StatCard
                label="Paid Bookings"
                value={stats.paidBookings}
                subtext={`${stats.ticketsSold} seats reserved`}
                icon={Ticket}
              />
              <StatCard
                label="Platform Revenue"
                value={formatPriceFromCents(stats.totalRevenue)}
                subtext="Confirmed payments"
                icon={CreditCard}
              />
            </div>

            <RevenueBarChart
              title="Monthly Platform Revenue (USD)"
              subtitle="Confirmed booking payments over the last 6 months"
              data={stats.monthlyRevenue}
              emptyMessage="Monthly revenue trend will appear once paid bookings are recorded."
            />

            <div className="grid gap-4 sm:grid-cols-3">
              {QUICK_LINKS.map(({ href, icon: Icon, title, description }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-border-default bg-surface p-4 shadow-xs transition-colors hover:border-accent"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-subtle text-ink-secondary transition-colors group-hover:bg-accent-soft group-hover:text-accent">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink-primary group-hover:text-accent">
                        {title}
                      </p>
                      <p className="text-xs text-ink-secondary">{description}</p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
  );
}

export default function AdminDashboardPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <AdminDashboardContent />
    </RouteGuard>
  );
}
