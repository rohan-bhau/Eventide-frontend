"use client";

import {
  Calendar,
  CalendarPlus,
  Compass,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useLogoutMutation } from "@/store/api/authApi";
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
    { label: "Overview & Bookings", href: "/dashboard/attendee", icon: LayoutDashboard, exact: true },
    { label: "Browse Events", href: "/events", icon: Compass },
  ],
  ORGANIZER: [
    { label: "Overview", href: "/dashboard/organizer", icon: LayoutDashboard, exact: true },
    { label: "My Events", href: "/dashboard/organizer/events", icon: Calendar, exact: true },
    { label: "Create Event", href: "/dashboard/organizer/events/new", icon: CalendarPlus, exact: true },
    { label: "My Bookings", href: "/dashboard/attendee", icon: Ticket, exact: true },
  ],
  ADMIN: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Events", href: "/dashboard/admin/events", icon: Calendar },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Create Event", href: "/dashboard/organizer/events/new", icon: CalendarPlus, exact: true },
  ],
};

export function DashboardShell({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = user ? ROLE_NAV_ITEMS[user.role] : [];

  async function handleLogout(): Promise<void> {
    await logout();
    setSidebarOpen(false);
    router.push("/");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-border-default px-4">
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-ink-primary"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-white">
            <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>Eventide</span>
        </Link>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-secondary hover:bg-subtle lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent-soft text-accent"
                  : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {user ? (
        <div className="border-t border-border-default p-3">
          <div className="rounded-md bg-subtle px-3 py-2">
            <p className="truncate text-sm font-medium text-ink-primary">
              {user.name}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={isLoggingOut}
            onClick={() => void handleLogout()}
            className="mt-2 w-full justify-start"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </Button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-page">
      <aside className="no-print hidden w-60 shrink-0 border-r border-border-default bg-surface lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <aside className="w-64 max-w-[80vw] border-r border-border-default bg-surface shadow-sm">
            {sidebarContent}
          </aside>
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-zinc-950/40"
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border-default bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open dashboard menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-primary hover:bg-subtle lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {user ? (
              <span className="rounded-md border border-border-default bg-subtle px-2.5 py-0.5 text-xs font-medium capitalize text-ink-secondary">
                {user.role.toLowerCase()} workspace
              </span>
            ) : null}
          </div>

          <Link
            href="/events"
            className="text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            Browse Events
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
