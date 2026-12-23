"use client";

import { LayoutDashboard, LogOut, Menu, Ticket, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { getDashboardPath } from "@/lib/routes";
import { useLogoutMutation } from "@/store/api/authApi";
import { useAppSelector } from "@/store/hooks";

export function Navbar(): ReactNode {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardHref = user ? getDashboardPath(user.role) : "/dashboard/attendee";

  async function handleLogout(): Promise<void> {
    await logout();
    setMenuOpen(false);
    router.push("/");
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border-default bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md text-base font-bold tracking-tight text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Eventide</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            <Link
              href="/events"
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                pathname.startsWith("/events")
                  ? "bg-accent-soft text-accent"
                  : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              )}
            >
              Browse Events
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border-default bg-surface px-3.5 text-sm font-medium text-ink-primary hover:bg-subtle/60"
              >
                <LayoutDashboard className="h-4 w-4 text-accent" aria-hidden="true" />
                Dashboard
              </Link>
              <span className="max-w-[140px] truncate text-sm font-medium text-ink-secondary">
                {user.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-primary hover:bg-subtle md:hidden cursor-pointer"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border-default bg-surface px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Home
            </Link>
            <Link
              href="/events"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Browse Events
            </Link>
            <div className="my-2 border-t border-border-default" />
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent text-sm font-medium text-white"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard ({user.name})
                </Link>
                <Button
                  variant="outline"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="mt-1 w-full"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Log out
                </Button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-border-default text-sm font-medium text-ink-primary"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-accent text-sm font-medium text-white"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
