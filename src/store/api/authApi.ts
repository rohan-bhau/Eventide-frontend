import type { LoginFormValues, RegisterFormValues } from "@/schemas/auth.schema";
import { baseApi } from "@/store/api/baseApi";
import { clearUser, setUser } from "@/store/slices/authSlice";
import type { ApiResponse, AuthUser } from "@/types/api";

interface AuthData {
  user: AuthUser;
}

export const authApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMe: builder.query<ApiResponse<AuthData>, void>({
      query: () => "/auth/me",
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          dispatch(clearUser());
        }
      },
      providesTags: ["Auth"],
    }),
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
          dispatch(authApi.util.upsertQueryData("getMe", undefined, data));
        } catch {
          // Handled by caller UI.
        }
      },
      invalidatesTags: ["Booking", "User", "Stats"],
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
          dispatch(authApi.util.upsertQueryData("getMe", undefined, data));
        } catch {
          // Handled by caller UI.
        }
      },
      invalidatesTags: ["Booking", "User", "Stats"],
    }),
    googleLogin: builder.mutation<ApiResponse<AuthData>, { idToken: string }>({
      query: (body) => ({
        url: "/auth/google",
        method: "POST",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
          dispatch(authApi.util.upsertQueryData("getMe", undefined, data));
        } catch {
          // Handled by caller UI.
        }
      },
      invalidatesTags: ["Booking", "User", "Stats"],
    }),
    logout: builder.mutation<ApiResponse<null>, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearUser());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const {
  useGetMeQuery,
  useRegisterMutation,
  useLoginMutation,
  useGoogleLoginMutation,
  useLogoutMutation,
} = authApi;
