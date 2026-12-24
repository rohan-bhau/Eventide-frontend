import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/types/api";
import type { BookingItem } from "@/types/booking";

export interface CreateCheckoutPayload {
  eventId: string;
  quantity: number;
  attendeeNote?: string;
}

export interface CreateCheckoutResult {
  booking: BookingItem;
  checkoutUrl: string | null;
  isFree: boolean;
}

export const bookingsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    createCheckout: builder.mutation<
      ApiResponse<CreateCheckoutResult>,
      CreateCheckoutPayload
    >({
      query: (body) => ({
        url: "/bookings/checkout",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Booking", "Event", "Stats"],
    }),
    verifyPaymentSession: builder.mutation<
      ApiResponse<{ booking: BookingItem }>,
      { sessionId: string }
    >({
      query: (body) => ({
        url: "/payments/verify-session",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Booking", "Event", "Stats"],
    }),
    getMyBookings: builder.query<ApiResponse<{ bookings: BookingItem[] }>, void>({
      query: () => "/bookings/mine",
      providesTags: ["Booking"],
    }),
    getBookingById: builder.query<ApiResponse<{ booking: BookingItem }>, string>({
      query: (id) => `/bookings/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Booking", id }],
    }),
    getEventBookings: builder.query<
      ApiResponse<{ bookings: BookingItem[] }>,
      string
    >({
      query: (eventId) => `/bookings/event/${encodeURIComponent(eventId)}`,
      providesTags: ["Booking"],
    }),
    updateBookingNote: builder.mutation<
      ApiResponse<{ booking: BookingItem }>,
      { id: string; attendeeNote: string | null }
    >({
      query: ({ id, attendeeNote }) => ({
        url: `/bookings/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: { attendeeNote },
      }),
      invalidatesTags: (_r, _e, { id }) => ["Booking", { type: "Booking", id }],
    }),
    updateBookingStatus: builder.mutation<
      ApiResponse<{ booking: BookingItem }>,
      { id: string; status: "CONFIRMED" | "CHECKED_IN" | "CANCELLED" }
    >({
      query: ({ id, status }) => ({
        url: `/bookings/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_r, _e, { id }) => [
        "Booking",
        { type: "Booking", id },
        "Event",
        "Stats",
      ],
    }),
    deleteBooking: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/bookings/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Booking", "Stats"],
    }),
  }),
});

export const {
  useCreateCheckoutMutation,
  useVerifyPaymentSessionMutation,
  useGetMyBookingsQuery,
  useGetBookingByIdQuery,
  useGetEventBookingsQuery,
  useUpdateBookingNoteMutation,
  useUpdateBookingStatusMutation,
  useDeleteBookingMutation,
} = bookingsApi;
