"use client";

import { ArrowRight, Calendar, CreditCard, Ticket, Users } from "lucide-react";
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

export default function AdminDashboardPage(): ReactNode {
  const { data, isLoading, isError, error, refetch } = useGetAdminStatsQuery();

  const stats = data?.data.stats;

  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Platform-wide accounts, published events, and verified Stripe
            payments.
          </p>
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
              <Link
                href="/dashboard/admin/users"
                className="group flex items-center justify-between rounded-lg border border-border-default bg-surface p-4 hover:border-accent"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-primary group-hover:text-accent">
                    Manage Users
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Change roles & block accounts
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-accent" />
              </Link>

              <Link
                href="/dashboard/admin/events"
                className="group flex items-center justify-between rounded-lg border border-border-default bg-surface p-4 hover:border-accent"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-primary group-hover:text-accent">
                    All Events
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Moderate platform listings
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-accent" />
              </Link>

              <Link
                href="/dashboard/admin/payments"
                className="group flex items-center justify-between rounded-lg border border-border-default bg-surface p-4 hover:border-accent"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-primary group-hover:text-accent">
                    Payments Ledger
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Audit all Stripe transactions
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-accent" />
              </Link>
            </div>
          </>
        )}
      </div>
    </RouteGuard>
  );
}
