import type { LoginFormValues, RegisterFormValues } from "@/schemas/auth.schema";
import { baseApi } from "@/store/api/baseApi";
import { setUser } from "@/store/slices/authSlice";
import type { ApiResponse, AuthUser } from "@/types/api";

interface AuthData {
  user: AuthUser;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<ApiResponse<AuthData>, RegisterFormValues>({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          // Handled by caller UI.
        }
      },
      invalidatesTags: ["Auth"],
    }),
    login: builder.mutation<ApiResponse<AuthData>, LoginFormValues>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          // Handled by caller UI.
        }
      },
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const { useRegisterMutation, useLoginMutation } = authApi;
