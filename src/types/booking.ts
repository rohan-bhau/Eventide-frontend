import type { EventCategory } from "./event";

export type BookingStatus =
  | "PENDING"
  | "PAID"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED" | "FAILED";

export interface BookingEventSummary {
  id: string;
  title: string;
  slug: string;
  category: EventCategory;
  venue: string;
  city: string;
  startDate: string;
  endDate: string;
  coverImage: string | null;
  organizerId: string;
}

export interface BookingAttendeeSummary {
  id: string;
  name: string;
  email: string;
}

export interface BookingItem {
  id: string;
  ticketCode: string;
  eventId: string;
  attendeeId: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  stripeSessionId: string | null;
  paidAt: string | null;
  attendeeNote: string | null;
  createdAt: string;
  updatedAt: string;
  event: BookingEventSummary;
  attendee: BookingAttendeeSummary;
}
