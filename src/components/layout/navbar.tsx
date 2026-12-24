"use client";

import { LayoutDashboard, LogOut, Menu, Ticket, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  UserAccountMenu,
  UserAvatar,
} from "@/components/shared/user-account-menu";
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
  const hostHref =
    user && (user.role === "ORGANIZER" || user.role === "ADMIN")
      ? "/dashboard/organizer/events/new"
      : "/register?role=ORGANIZER";

  const navLinks = [
    { label: "Home", href: "/", active: pathname === "/" },
    {
      label: "Browse Events",
      href: "/events",
      active: pathname.startsWith("/events"),
    },
    {
      label: "Host an Event",
      href: hostHref,
      active: pathname === "/dashboard/organizer/events/new",
    },
  ];

  async function handleLogout(): Promise<void> {
    await logout();
    setMenuOpen(false);
    router.push("/");
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border-default bg-surface/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="justify-self-start">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md text-base font-bold tracking-tight text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Eventide</span>
          </Link>
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-1 md:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "rounded-md px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                item.active
                  ? "bg-accent-soft text-accent"
                  : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-2.5 justify-self-end md:flex">
          {user ? (
            <UserAccountMenu user={user} />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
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
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium",
                  item.active
                    ? "bg-accent-soft text-accent"
                    : "text-ink-primary hover:bg-subtle"
                )}
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 border-t border-border-default" />

            {user ? (
              <>
                <div className="mb-2 flex items-center gap-3 px-2 py-1">
                  <UserAvatar user={user} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-primary">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent text-sm font-medium text-white"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <Button
                  variant="outline"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="mt-1.5 w-full"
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
