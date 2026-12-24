"use client";

import {
  Calendar,
  CalendarPlus,
  Compass,
  CreditCard,
  LayoutDashboard,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { UserAccountMenu } from "@/components/shared/user-account-menu";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import type { UserRole } from "@/types/api";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  ATTENDEE: [
    {
      label: "Overview & Bookings",
      href: "/dashboard/attendee",
      icon: LayoutDashboard,
      exact: true,
    },
    { label: "Browse Events", href: "/events", icon: Compass },
  ],
  ORGANIZER: [
    {
      label: "Overview",
      href: "/dashboard/organizer",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "My Events",
      href: "/dashboard/organizer/events",
      icon: Calendar,
      exact: true,
    },
    {
      label: "Create Event",
      href: "/dashboard/organizer/events/new",
      icon: CalendarPlus,
      exact: true,
    },
    {
      label: "My Bookings",
      href: "/dashboard/attendee",
      icon: Ticket,
      exact: true,
    },
  ],
  ADMIN: [
    {
      label: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Events", href: "/dashboard/admin/events", icon: Calendar },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    {
      label: "Create Event",
      href: "/dashboard/organizer/events/new",
      icon: CalendarPlus,
      exact: true,
    },
  ],
};

export function DashboardShell({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);
  const navItems = user ? ROLE_NAV_ITEMS[user.role] : [];

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="no-print sticky top-0 z-30 border-b border-border-default bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md text-base font-bold tracking-tight text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Eventide</span>
            </Link>

            {user ? (
              <>
                <span className="text-border-strong" aria-hidden="true">
                  /
                </span>
                <span className="rounded-md border border-border-default bg-page px-2.5 py-1 text-xs font-medium capitalize text-ink-secondary">
                  {user.role.toLowerCase()}
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-4">
            <nav
              aria-label="Site links"
              className="hidden items-center gap-1 sm:flex"
            >
              <Link
                href="/"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
              >
                Home
              </Link>
              <Link
                href="/events"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
              >
                Browse Events
              </Link>
            </nav>

            {user ? <UserAccountMenu user={user} /> : null}
          </div>
        </div>

        <div className="border-t border-border-default/80 bg-surface">
          <nav
            aria-label="Dashboard sections"
            className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 sm:px-6"
          >
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                    isActive
                      ? "border-accent text-accent"
                      : "border-transparent text-ink-secondary hover:border-border-strong hover:text-ink-primary"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
