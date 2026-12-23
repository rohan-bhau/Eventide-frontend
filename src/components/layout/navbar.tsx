"use client";

import { LayoutDashboard, Menu, Ticket, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getDashboardPath } from "@/lib/routes";
import { useAppSelector } from "@/store/hooks";

export function Navbar(): ReactNode {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const dashboardHref = user ? getDashboardPath(user.role) : "/dashboard/attendee";

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  return (
    <header className="no-print sticky top-0 z-30 h-16 border-b border-border-default bg-surface">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Eventide</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            <Link
              href="/events"
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                pathname.startsWith("/events")
                  ? "bg-accent-soft text-accent"
                  : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              )}
            >
              Browse Events
            </Link>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border-default bg-surface px-3.5 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <LayoutDashboard className="h-4 w-4 text-accent" aria-hidden="true" />
                Dashboard
              </Link>
              <span className="text-sm font-medium text-ink-secondary">
                {user.name}
              </span>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-primary hover:bg-subtle md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <dialog
        id="mobile-nav-drawer"
        ref={drawerRef}
        aria-label="Mobile navigation"
        onCancel={(event) => {
          event.preventDefault();
          setDrawerOpen(false);
        }}
        onClick={(event) => {
          if (event.target === drawerRef.current) {
            setDrawerOpen(false);
          }
        }}
        className="m-0 ml-auto h-full max-h-none w-[min(20rem,85vw)] border-l border-border-default bg-surface p-0"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border-default px-4">
            <span className="text-base font-bold text-ink-primary">Eventide</span>
            <button
              type="button"
              autoFocus
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-secondary hover:bg-subtle hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile primary" className="flex flex-1 flex-col gap-1 p-4">
            <Link
              href="/"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Home
            </Link>
            <Link
              href="/events"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Browse Events
            </Link>

            <div className="my-3 border-t border-border-default" />

            {user ? (
              <Link
                href={dashboardHref}
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard ({user.name})
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-border-default text-sm font-medium text-ink-primary hover:bg-subtle"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-accent text-sm font-medium text-white hover:bg-accent-hover"
                >
                  Create account
                </Link>
              </div>
            )}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
