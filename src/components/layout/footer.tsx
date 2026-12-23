import { Ticket } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function Footer(): ReactNode {
  return (
    <footer className="no-print border-t border-border-default bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <Ticket className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Eventide</span>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-6 text-sm text-ink-secondary"
        >
          <Link href="/events" className="hover:text-ink-primary transition-colors">
            Browse Events
          </Link>
          <Link
            href="/register?role=ORGANIZER"
            className="hover:text-ink-primary transition-colors"
          >
            Host an Event
          </Link>
          <Link href="/login" className="hover:text-ink-primary transition-colors">
            Sign in
          </Link>
        </nav>

        <p className="text-xs text-ink-muted">
          &copy; {new Date().getFullYear()} Eventide
        </p>
      </div>
    </footer>
  );
}
