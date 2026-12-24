"use client";

import { useParams, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EventForm } from "@/components/events/event-form";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import type { CreateEventPayload } from "@/schemas/event.schema";
import {
  useGetEventByIdQuery,
  useUpdateEventMutation,
} from "@/store/api/eventsApi";

function toDateTimeLocalValue(isoDate: string): string {
  const date = new Date(isoDate);
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function EditEventPage(): ReactNode {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params?.id ?? "";

  const { data, isLoading, isError, error, refetch } = useGetEventByIdQuery(
    eventId,
    { skip: !eventId }
  );
  const [updateEvent, { isLoading: isSaving }] = useUpdateEventMutation();

  const event = data?.data.event;

  async function handleUpdate(payload: CreateEventPayload): Promise<void> {
    await updateEvent({ id: eventId, body: payload }).unwrap();
    router.push("/dashboard/organizer/events");
  }

  return (
    <RouteGuard allowedRoles={["ORGANIZER", "ADMIN"]}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
            Edit Event
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Update event details, schedule, pricing, or total seat capacity.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-[520px] w-full rounded-lg" />
        ) : isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load event details.")}
            onRetry={() => void refetch()}
          />
        ) : !event ? (
          <EmptyState
            title="Event not found"
            description="This event does not exist or may have been deleted."
            actionLabel="Back to My Events"
            actionHref="/dashboard/organizer/events"
          />
        ) : (
          <EventForm
            initialValues={{
              title: event.title,
              description: event.description,
              category: event.category,
              venue: event.venue,
              city: event.city,
              startDate: toDateTimeLocalValue(event.startDate),
              endDate: toDateTimeLocalValue(event.endDate),
              ticketPriceDollars: (event.ticketPrice / 100).toFixed(2),
              totalSeats: String(event.totalSeats),
              coverImage: event.coverImage ?? "",
              status: event.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
            }}
            submitLabel="Save Changes"
            isSubmitting={isSaving}
            onSubmit={handleUpdate}
            onCancel={() => router.push("/dashboard/organizer/events")}
          />
        )}
      </div>
    </RouteGuard>
  );
}
