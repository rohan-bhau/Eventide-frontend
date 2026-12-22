import type { ReactNode } from "react";

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-bold text-zinc-950">Eventide</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Frontend foundation initialized.
      </p>
    </main>
  );
}
