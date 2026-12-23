import { z } from "zod";

export const EVENT_CATEGORIES = [
  "CONFERENCE",
  "WORKSHOP",
  "CONCERT",
  "SPORTS",
  "MEETUP",
  "EXHIBITION",
] as const;

export const eventFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(120, "Title cannot exceed 120 characters"),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters")
      .max(5000, "Description cannot exceed 5000 characters"),
    category: z.enum(EVENT_CATEGORIES),
    venue: z
      .string()
      .trim()
      .min(2, "Venue is required")
      .max(160, "Venue cannot exceed 160 characters"),
    city: z
      .string()
      .trim()
      .min(2, "City is required")
      .max(80, "City cannot exceed 80 characters"),
    startDate: z.string().min(1, "Start date and time are required"),
    endDate: z.string().min(1, "End date and time are required"),
    ticketPriceDollars: z
      .string()
      .min(1, "Ticket price is required")
      .refine((val) => {
        const num = Number(val);
        return Number.isFinite(num) && num >= 0 && num <= 100000;
      }, "Enter a valid non-negative price"),
    totalSeats: z
      .string()
      .min(1, "Total seats is required")
      .refine((val) => {
        const num = Number(val);
        return Number.isInteger(num) && num >= 1 && num <= 100000;
      }, "Total seats must be a whole number (1–100,000)"),
    coverImage: z.string().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    }
  );

export type EventFormValues = z.infer<typeof eventFormSchema>;

export interface CreateEventPayload {
  title: string;
  description: string;
  category: (typeof EVENT_CATEGORIES)[number];
  venue: string;
  city: string;
  startDate: string;
  endDate: string;
  ticketPrice: number;
  totalSeats: number;
  coverImage: string | null;
  status: "DRAFT" | "PUBLISHED";
}
