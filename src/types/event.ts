export type EventCategory =
  | "CONFERENCE"
  | "WORKSHOP"
  | "CONCERT"
  | "SPORTS"
  | "MEETUP"
  | "EXHIBITION";

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

export interface EventOrganizerSummary {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: EventCategory;
  venue: string;
  city: string;
  startDate: string;
  endDate: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  coverImage: string | null;
  status: EventStatus;
  organizerId: string;
  createdAt: string;
  updatedAt: string;
  organizer: EventOrganizerSummary;
}

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  CONFERENCE: "Conference",
  WORKSHOP: "Workshop",
  CONCERT: "Concert",
  SPORTS: "Sports",
  MEETUP: "Meetup",
  EXHIBITION: "Exhibition",
};

export function formatPriceFromCents(cents: number): string {
  if (cents === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
