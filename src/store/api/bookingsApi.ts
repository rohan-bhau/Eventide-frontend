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
  }),
});

export const {
  useCreateCheckoutMutation,
  useVerifyPaymentSessionMutation,
} = bookingsApi;
