"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EventForm } from "@/components/events/event-form";
import type { CreateEventPayload } from "@/schemas/event.schema";
import { useCreateEventMutation } from "@/store/api/eventsApi";
import { useAppSelector } from "@/store/hooks";

function NewEventContent(): ReactNode {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [createEvent, { isLoading }] = useCreateEventMutation();

  async function handleCreate(payload: CreateEventPayload): Promise<void> {
    await createEvent(payload).unwrap();
    router.push(
      user?.role === "ADMIN"
        ? "/dashboard/admin/events"
        : "/dashboard/organizer/events"
    );
  }

  return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
            Create Event
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Set event details, ticket pricing, and total seat capacity.
          </p>
        </div>

        <EventForm
          submitLabel="Publish Event"
          isSubmitting={isLoading}
          onSubmit={handleCreate}
          onCancel={() => router.back()}
        />
      </div>
  );
}

export default function NewEventPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ORGANIZER", "ADMIN"]}>
      <NewEventContent />
    </RouteGuard>
  );
}
