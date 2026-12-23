import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/public-shell";

export default function HomePage(): ReactNode {
  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">
          Find local events and book verified seats.
        </h1>
        <p className="mt-2 max-w-xl text-sm text-ink-secondary">
          Browse workshops, concerts, and community meetups with instant Stripe
          checkout.
        </p>
      </section>
    </PublicShell>
  );
}
