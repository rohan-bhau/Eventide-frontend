import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/types/api";

export interface AttendeeStats {
  totalBookings: number;
  upcomingEvents: number;
  totalSeatsBooked: number;
  totalSpent: number;
}

export interface OrganizerEventRevenuePoint {
  label: string;
  revenueDollars: number;
  ticketsSold: number;
}

export interface OrganizerStats {
  totalEvents: number;
  publishedEvents: number;
  ticketsSold: number;
  totalRevenue: number;
  revenueByEvent: OrganizerEventRevenuePoint[];
}

export interface MonthlyRevenuePoint {
  label: string;
  revenueDollars: number;
  bookings: number;
}

export interface AdminStats {
  totalUsers: number;
  blockedUsers: number;
  totalEvents: number;
  paidBookings: number;
  ticketsSold: number;
  totalRevenue: number;
  monthlyRevenue: MonthlyRevenuePoint[];
}

export const statsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAttendeeStats: builder.query<ApiResponse<{ stats: AttendeeStats }>, void>(
      {
        query: () => "/stats/attendee",
        providesTags: ["Stats", "Booking"],
      }
    ),
    getOrganizerStats: builder.query<
      ApiResponse<{ stats: OrganizerStats }>,
      void
    >({
      query: () => "/stats/organizer",
      providesTags: ["Stats", "Event", "Booking"],
    }),
    getAdminStats: builder.query<ApiResponse<{ stats: AdminStats }>, void>({
      query: () => "/stats/admin",
      providesTags: ["Stats", "User", "Event", "Booking"],
    }),
  }),
});

export const {
  useGetAttendeeStatsQuery,
  useGetOrganizerStatsQuery,
  useGetAdminStatsQuery,
} = statsApi;
