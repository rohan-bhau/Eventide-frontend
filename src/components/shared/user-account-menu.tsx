"use client";

import {
  Calendar,
  CalendarPlus,
  ChevronDown,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Ticket,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getDashboardPath } from "@/lib/routes";
import { useLogoutMutation } from "@/store/api/authApi";
import type { AuthUser } from "@/types/api";

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

export function UserAvatar({
  user,
  size = "sm",
}: {
  user: AuthUser;
  size?: "sm" | "md";
}): ReactNode {
  const sizeClass = size === "md" ? "h-9 w-9 text-xs" : "h-8 w-8 text-xs";

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        className={cn("rounded-full object-cover", sizeClass)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-full bg-accent font-semibold text-white",
        sizeClass
      )}
    >
      {getUserInitials(user.name)}
    </span>
  );
}

export function UserAccountMenu({ user }: { user: AuthUser }): ReactNode {
  const router = useRouter();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const dashboardHref = getDashboardPath(user.role);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent): void {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleLogout(): Promise<void> {
    await logout();
    setOpen(false);
    router.push("/");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Open account menu"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full border border-border-default bg-surface p-1 pr-2.5 transition-colors hover:border-border-strong hover:bg-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
      >
        <UserAvatar user={user} />
        <span className="hidden max-w-[110px] truncate text-sm font-medium text-ink-primary sm:inline">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-ink-muted transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 rounded-lg border border-border-default bg-surface p-1.5 shadow-sm"
        >
          <div className="border-b border-border-default px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-ink-primary">
                {user.name}
              </p>
              <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                {user.role}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-ink-muted">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
            >
              <Home className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              Home
            </Link>

            <Link
              href={dashboardHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
            >
              <LayoutDashboard
                className="h-4 w-4 text-accent"
                aria-hidden="true"
              />
              Dashboard
            </Link>

            {user.role !== "ADMIN" ? (
              <Link
                href="/dashboard/attendee"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
              >
                <Ticket
                  className="h-4 w-4 text-ink-secondary"
                  aria-hidden="true"
                />
                My Bookings
              </Link>
            ) : null}

            {user.role === "ORGANIZER" ? (
              <>
                <Link
                  href="/dashboard/organizer/events"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
                >
                  <Calendar
                    className="h-4 w-4 text-ink-secondary"
                    aria-hidden="true"
                  />
                  My Events
                </Link>
                <Link
                  href="/dashboard/organizer/events/new"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
                >
                  <CalendarPlus
                    className="h-4 w-4 text-ink-secondary"
                    aria-hidden="true"
                  />
                  Create Event
                </Link>
              </>
            ) : null}

            {user.role === "ADMIN" ? (
              <>
                <Link
                  href="/dashboard/admin/users"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
                >
                  <Users
                    className="h-4 w-4 text-ink-secondary"
                    aria-hidden="true"
                  />
                  Manage Users
                </Link>
                <Link
                  href="/dashboard/admin/payments"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-primary hover:bg-subtle"
                >
                  <CreditCard
                    className="h-4 w-4 text-ink-secondary"
                    aria-hidden="true"
                  />
                  All Payments
                </Link>
              </>
            ) : null}
          </div>

          <div className="border-t border-border-default pt-1">
            <button
              type="button"
              role="menuitem"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {isLoggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
