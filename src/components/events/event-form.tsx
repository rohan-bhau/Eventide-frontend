"use client";

import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/apiError";
import {
  EVENT_CATEGORIES,
  eventFormSchema,
  type CreateEventPayload,
  type EventFormValues,
} from "@/schemas/event.schema";
import { useUploadEventImageMutation } from "@/store/api/eventsApi";
import { EVENT_CATEGORY_LABELS } from "@/types/event";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export interface EventFormProps {
  initialValues?: Partial<EventFormValues>;
  submitLabel: string;
  isSubmitting: boolean;
  onSubmit: (payload: CreateEventPayload) => Promise<void>;
  onCancel?: () => void;
}

const DEFAULT_VALUES: EventFormValues = {
  title: "",
  description: "",
  category: "CONFERENCE",
  venue: "",
  city: "",
  startDate: "",
  endDate: "",
  ticketPriceDollars: "0",
  totalSeats: "50",
  coverImage: "",
  status: "PUBLISHED",
};

export function EventForm({
  initialValues,
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
}: EventFormProps): ReactNode {
  const [values, setValues] = useState<EventFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [uploadImage, { isLoading: isUploading }] =
    useUploadEventImageMutation();

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setUploadError("Image must be 5MB or smaller.");
      return;
    }

    try {
      const response = await uploadImage(file).unwrap();
      setValues((prev) => ({ ...prev, coverImage: response.data.url }));
    } catch (err) {
      setUploadError(getApiErrorMessage(err, "Failed to upload cover image."));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const parsed = eventFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    const payload: CreateEventPayload = {
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      venue: parsed.data.venue,
      city: parsed.data.city,
      startDate: new Date(parsed.data.startDate).toISOString(),
      endDate: new Date(parsed.data.endDate).toISOString(),
      ticketPrice: Math.round(Number(parsed.data.ticketPriceDollars) * 100),
      totalSeats: Number(parsed.data.totalSeats),
      coverImage: parsed.data.coverImage?.trim() || null,
      status: parsed.data.status,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const serverFields = getApiFieldErrors(err);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setFormError(getApiErrorMessage(err, "Unable to save event."));
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {formError}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="event-cover-input">Cover image (optional)</Label>
            {values.coverImage ? (
              <div className="relative overflow-hidden rounded-lg border border-border-default bg-subtle">
                <img
                  src={values.coverImage}
                  alt="Uploaded event cover preview"
                  className="aspect-[16/9] max-h-64 w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-border-default bg-surface px-3 py-2">
                  <span className="truncate text-xs text-ink-secondary">
                    Uploaded via ImgBB
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setValues((prev) => ({ ...prev, coverImage: "" }))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="event-cover-input"
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-subtle/50 px-6 py-8 text-center transition-colors hover:border-accent hover:bg-accent-soft/40"
              >
                {isUploading ? (
                  <UploadCloud
                    className="h-6 w-6 animate-pulse text-accent"
                    aria-hidden="true"
                  />
                ) : (
                  <ImagePlus
                    className="h-6 w-6 text-ink-secondary"
                    aria-hidden="true"
                  />
                )}
                <span className="mt-2 text-sm font-medium text-ink-primary">
                  {isUploading
                    ? "Uploading image..."
                    : "Click to upload event cover"}
                </span>
                <span className="mt-1 text-xs text-ink-muted">
                  JPEG, PNG, or WebP up to 5MB
                </span>
              </label>
            )}
            <input
              id="event-cover-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isUploading}
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
            {uploadError ? (
              <p role="alert" className="text-xs text-red-700">
                {uploadError}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="event-title">Event title</Label>
              <Input
                id="event-title"
                name="title"
                required
                value={values.title}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, title: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={
                  fieldErrors.title ? "event-title-error" : undefined
                }
                placeholder="Dhaka Full-Stack Builders Summit"
              />
              {fieldErrors.title ? (
                <p id="event-title-error" className="text-xs text-red-700">
                  {fieldErrors.title}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-category">Category</Label>
              <select
                id="event-category"
                name="category"
                value={values.category}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    category: e.target.value as EventFormValues["category"],
                  }))
                }
                className="flex h-10 w-full rounded-md border border-border-default bg-surface px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {EVENT_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-status">Visibility status</Label>
              <select
                id="event-status"
                name="status"
                value={values.status}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    status: e.target.value as EventFormValues["status"],
                  }))
                }
                className="flex h-10 w-full rounded-md border border-border-default bg-surface px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="PUBLISHED">Published (visible to attendees)</option>
                <option value="DRAFT">Draft (hidden from listing)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-venue">Venue</Label>
              <Input
                id="event-venue"
                name="venue"
                required
                value={values.venue}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, venue: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.venue)}
                aria-describedby={
                  fieldErrors.venue ? "event-venue-error" : undefined
                }
                placeholder="Krishibid Institution Auditorium"
              />
              {fieldErrors.venue ? (
                <p id="event-venue-error" className="text-xs text-red-700">
                  {fieldErrors.venue}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-city">City</Label>
              <Input
                id="event-city"
                name="city"
                required
                value={values.city}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, city: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.city)}
                aria-describedby={
                  fieldErrors.city ? "event-city-error" : undefined
                }
                placeholder="Dhaka"
              />
              {fieldErrors.city ? (
                <p id="event-city-error" className="text-xs text-red-700">
                  {fieldErrors.city}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-start">Start date & time</Label>
              <Input
                id="event-start"
                name="startDate"
                type="datetime-local"
                required
                value={values.startDate}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, startDate: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.startDate)}
                aria-describedby={
                  fieldErrors.startDate ? "event-start-error" : undefined
                }
              />
              {fieldErrors.startDate ? (
                <p id="event-start-error" className="text-xs text-red-700">
                  {fieldErrors.startDate}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-end">End date & time</Label>
              <Input
                id="event-end"
                name="endDate"
                type="datetime-local"
                required
                value={values.endDate}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, endDate: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.endDate)}
                aria-describedby={
                  fieldErrors.endDate ? "event-end-error" : undefined
                }
              />
              {fieldErrors.endDate ? (
                <p id="event-end-error" className="text-xs text-red-700">
                  {fieldErrors.endDate}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-price">Ticket price (USD)</Label>
              <Input
                id="event-price"
                name="ticketPriceDollars"
                type="number"
                min="0"
                step="0.01"
                required
                value={values.ticketPriceDollars}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    ticketPriceDollars: e.target.value,
                  }))
                }
                aria-invalid={Boolean(fieldErrors.ticketPriceDollars)}
                aria-describedby={
                  fieldErrors.ticketPriceDollars ? "event-price-error" : undefined
                }
                placeholder="25.00"
              />
              {fieldErrors.ticketPriceDollars ? (
                <p id="event-price-error" className="text-xs text-red-700">
                  {fieldErrors.ticketPriceDollars}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-seats">Total seats</Label>
              <Input
                id="event-seats"
                name="totalSeats"
                type="number"
                min="1"
                step="1"
                required
                value={values.totalSeats}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, totalSeats: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.totalSeats)}
                aria-describedby={
                  fieldErrors.totalSeats ? "event-seats-error" : undefined
                }
                placeholder="100"
              />
              {fieldErrors.totalSeats ? (
                <p id="event-seats-error" className="text-xs text-red-700">
                  {fieldErrors.totalSeats}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="event-description">Description</Label>
              <textarea
                id="event-description"
                name="description"
                rows={5}
                required
                value={values.description}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description ? "event-description-error" : undefined
                }
                placeholder="Describe the schedule, speakers, and what attendees should bring."
                className="w-full rounded-md border border-border-default bg-surface px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[invalid=true]:border-red-600"
              />
              {fieldErrors.description ? (
                <p id="event-description-error" className="text-xs text-red-700">
                  {fieldErrors.description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border-default pt-4">
            {onCancel ? (
              <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
                Cancel
              </Button>
            ) : null}
            <Button
              type="submit"
              disabled={isSubmitting || isUploading}
            >
              {isSubmitting ? "Saving..." : submitLabel}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
