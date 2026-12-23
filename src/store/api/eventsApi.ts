import type { CreateEventPayload } from "@/schemas/event.schema";
import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/types/api";
import type { EventItem } from "@/types/event";

export const eventsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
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

export const { useUploadEventImageMutation, useCreateEventMutation } = eventsApi;
