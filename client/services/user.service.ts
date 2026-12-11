import { type IUserProfile, SET_AUTH_TOKEN, SET_AUTH_USER } from "@/store/app/auth.slice";
import { apiService } from "./api.service";
import type { ApiResponse, TokenResponse } from "./auth.service";

export type ProfileInput = { firstName: string; lastName: string };

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type CreatePasswordInput = { password: string; confirmPassword: string };

type NewTokensResponse = ApiResponse<{ token: TokenResponse }>;

/**
 * For endpoints that sign out other devices: once the request succeeds, save
 * the new tokens the server sent so this device stays signed in.
 */
const saveNewTokens = async (
  _arg: unknown,
  {
    dispatch,
    queryFulfilled,
  }: { dispatch: (action: unknown) => unknown; queryFulfilled: Promise<{ data: NewTokensResponse }> },
) => {
  const { data } = await queryFulfilled.catch(() => ({ data: null }));
  const token = data?.data?.token;
  if (token) {
    dispatch(
      SET_AUTH_TOKEN({
        access: token.accessToken,
        refresh: token.refreshToken,
        expires: token.tokenExpiry,
      }),
    );
  }
};

const userApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    // Saves the name, then updates the stored user so the header shows it at once.
    updateProfile: builder.mutation<ApiResponse<IUserProfile>, ProfileInput>({
      query: (body) => ({ url: "/users/me", method: "PUT", body }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: null }));
        if (data?.data) dispatch(SET_AUTH_USER(data.data));
      },
    }),
    // Changing the password also signs out other devices.
    changePassword: builder.mutation<NewTokensResponse, ChangePasswordInput>({
      query: (body) => ({ url: "/users/me/password", method: "PUT", body }),
      onQueryStarted: saveNewTokens,
    }),
    // First sign-in: create the password; the server returns the user with isFirstTime false.
    createPassword: builder.mutation<ApiResponse<IUserProfile>, CreatePasswordInput>({
      query: (body) => ({ url: "/users/me/create-password", method: "POST", body }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: null }));
        if (data?.data) dispatch(SET_AUTH_USER(data.data));
      },
    }),
    // Turns two-factor sign-in on or off; the server returns the updated user.
    setTwoFactor: builder.mutation<ApiResponse<IUserProfile>, { enabled: boolean }>({
      query: (body) => ({ url: "/users/me/two-factor", method: "PUT", body }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: null }));
        if (data?.data) dispatch(SET_AUTH_USER(data.data));
      },
    }),
    signOutOthers: builder.mutation<NewTokensResponse, void>({
      query: () => ({ url: "/users/me/sign-out-others", method: "POST" }),
      onQueryStarted: saveNewTokens,
    }),
  }),
});

export const {
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useCreatePasswordMutation,
  useSignOutOthersMutation,
  useSetTwoFactorMutation,
} = userApi;
