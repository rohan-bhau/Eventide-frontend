import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    // Proxied same-origin via next.config.ts rewrites so auth cookies stay first-party.
    baseUrl: "/api/v1",
    credentials: "include",
  }),
  tagTypes: ["Auth", "Event", "Booking", "User", "Stats"],
  endpoints: () => ({}),
});
