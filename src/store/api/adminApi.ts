import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse, AuthUser, UserRole } from "@/types/api";
import type { BookingStatus, PaymentStatus } from "@/types/booking";
import type { EventItem } from "@/types/event";

export interface AdminUserItem extends AuthUser {
  _count: {
    organizedEvents: number;
    bookings: number;
  };
}

export interface AdminPaymentItem {
  id: string;
  ticketCode: string;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
  attendee: { id: string; name: string; email: string };
  event: {
    id: string;
    title: string;
    slug: string;
    organizer: { id: string; name: string };
  };
}

export interface AdminPaymentsResponse {
  payments: AdminPaymentItem[];
  summary: {
    totalConfirmedRevenue: number;
    paidBookingsCount: number;
  };
}

export const adminApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAdminUsers: builder.query<
      ApiResponse<{ users: AdminUserItem[] }>,
      { q?: string; role?: UserRole | ""; page?: number }
    >({
      query: ({ q, role, page = 1 }) => {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (role) params.set("role", role);
        params.set("page", String(page));
        return `/admin/users?${params.toString()}`;
      },
      providesTags: ["User"],
    }),
    updateUserRole: builder.mutation<
      ApiResponse<{ user: AuthUser }>,
      { id: string; role: UserRole }
    >({
      query: ({ id, role }) => ({
        url: `/admin/users/${encodeURIComponent(id)}/role`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: ["User", "Stats"],
    }),
    updateUserBlock: builder.mutation<
      ApiResponse<{ user: AuthUser }>,
      { id: string; isBlocked: boolean }
    >({
      query: ({ id, isBlocked }) => ({
        url: `/admin/users/${encodeURIComponent(id)}/block`,
        method: "PATCH",
        body: { isBlocked },
      }),
      invalidatesTags: ["User", "Stats"],
    }),
    getAdminPayments: builder.query<
      ApiResponse<AdminPaymentsResponse>,
      { paymentStatus?: PaymentStatus | ""; page?: number }
    >({
      query: ({ paymentStatus, page = 1 }) => {
        const params = new URLSearchParams();
        if (paymentStatus) params.set("paymentStatus", paymentStatus);
        params.set("page", String(page));
        return `/admin/payments?${params.toString()}`;
      },
      providesTags: ["Booking", "Stats"],
    }),
    getAdminEvents: builder.query<
      ApiResponse<{ events: EventItem[] }>,
      { q?: string; page?: number }
    >({
      query: ({ q, page = 1 }) => {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        params.set("page", String(page));
        return `/admin/events?${params.toString()}`;
      },
      providesTags: ["Event"],
    }),
  }),
});

export const {
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateUserBlockMutation,
  useGetAdminPaymentsQuery,
  useGetAdminEventsQuery,
} = adminApi;
