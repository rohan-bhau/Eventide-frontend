import { ArrowLeft, Ticket } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthSplitShell({
  title,
  subtitle,
  children,
}: AuthSplitShellProps): ReactNode {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md text-base font-bold tracking-tight text-ink-primary transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Eventide</span>
          </Link>
        </div>

        <div className="rounded-xl border border-border-default bg-surface p-6 shadow-xs sm:p-8">
          <div className="text-center">
            <h1 className="text-xl font-semibold tracking-tight text-ink-primary">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p>
          </div>

          <div className="mt-6">{children}</div>
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
