import type { CreateEventPayload } from "@/schemas/event.schema";
import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/types/api";
import type { EventCategory, EventItem } from "@/types/event";

export interface ListEventsParams {
  q?: string;
  category?: EventCategory | "";
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  availableOnly?: boolean;
  sort?: "date_asc" | "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
}

export const eventsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getEvents: builder.query<ApiResponse<{ events: EventItem[] }>, ListEventsParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.q) searchParams.set("q", params.q);
        if (params?.category) searchParams.set("category", params.category);
        if (params?.city) searchParams.set("city", params.city);
        if (params?.minPrice !== undefined)
          searchParams.set("minPrice", String(params.minPrice));
        if (params?.maxPrice !== undefined)
          searchParams.set("maxPrice", String(params.maxPrice));
        if (params?.availableOnly) searchParams.set("availableOnly", "true");
        if (params?.sort) searchParams.set("sort", params.sort);
        if (params?.page) searchParams.set("page", String(params.page));
        if (params?.limit) searchParams.set("limit", String(params.limit));

        const queryString = searchParams.toString();
        return queryString ? `/events?${queryString}` : "/events";
      },
      providesTags: ["Event"],
    }),
    getEventById: builder.query<ApiResponse<{ event: EventItem }>, string>({
      query: (id) => `/events/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Event", id }],
    }),
    uploadEventImage: builder.mutation<ApiResponse<{ url: string }>, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("image", file);
        return {
          url: "/uploads/image",
          method: "POST",
          body: formData,
        };
      },
    }),
    createEvent: builder.mutation<ApiResponse<{ event: EventItem }>, CreateEventPayload>({
      query: (body) => ({
        url: "/events",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Event", "Stats"],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventByIdQuery,
  useUploadEventImageMutation,
  useCreateEventMutation,
} = eventsApi;
