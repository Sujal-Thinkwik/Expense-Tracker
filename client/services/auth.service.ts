import {
  IUserProfile,
  SET_AUTH_TOKEN,
  SET_AUTH_USER,
} from "@/store/app/auth.slice";
import { apiService } from "./api.service";

export type SignUpRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  details?: unknown;
};

export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  tokenExpiry: string | number;
};

export type SignedInData = { user: IUserProfile; token: TokenResponse };

/** Sign-in with two-factor on: no tokens yet, a code was emailed instead. */
export type TwoFactorChallenge = {
  twoFactorRequired: true;
  challengeToken: string;
  /** Where the code went, masked, e.g. "as•••••@gmail.com". */
  email: string;
  /** Seconds until the code stops working. */
  expiresIn: number;
};

/**
 * Once a sign-in finishes (password, or password + code), saves the user and
 * tokens. Does nothing for a two-factor challenge, which has no tokens yet.
 */
const saveSignIn = async (
  _arg: unknown,
  {
    dispatch,
    queryFulfilled,
  }: {
    dispatch: (action: unknown) => unknown;
    queryFulfilled: Promise<{ data: ApiResponse<SignedInData | TwoFactorChallenge> }>;
  },
) => {
  const { data } = await queryFulfilled.catch(() => ({ data: null }));
  const result = data?.data;
  if (!data?.success || !result || !("token" in result)) return;

  const { user, token } = result;
  dispatch(
    SET_AUTH_USER({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isFirstTime: user.isFirstTime ?? false,
      twoFactorEnabled: user.twoFactorEnabled ?? false,
      createdAt: user.createdAt,
    }),
  );
  dispatch(
    SET_AUTH_TOKEN({
      access: token.accessToken,
      refresh: token.refreshToken,
      expires: token.tokenExpiry,
    }),
  );
};

export const authApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    signUp: builder.mutation<ApiResponse<{ userId?: number }>, SignUpRequest>({
      query: (body) => ({
        url: "/auth/signup",
        method: "POST",
        body,
      }),
    }),
    // Signs in, or (two-factor on) emails a code and returns a challenge instead of tokens.
    signIn: builder.mutation<
      ApiResponse<SignedInData | TwoFactorChallenge>,
      { email: string; password: string }
    >({
      query: (body) => ({
        url: "/auth/signin",
        method: "POST",
        body,
      }),
      onQueryStarted: saveSignIn,
    }),
    // Second step of a two-factor sign-in: the emailed code.
    verifyOtp: builder.mutation<
      ApiResponse<SignedInData>,
      { challengeToken: string; code: string }
    >({
      query: (body) => ({ url: "/auth/verify-otp", method: "POST", body }),
      onQueryStarted: saveSignIn,
    }),
    // Emails a new code; the old code and challenge stop working.
    resendOtp: builder.mutation<ApiResponse<TwoFactorChallenge>, { challengeToken: string }>({
      query: (body) => ({ url: "/auth/resend-otp", method: "POST", body }),
    }),
    logout: builder.mutation<ApiResponse<null>, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
    forgotPassword: builder.mutation<ApiResponse<null>, { email: string }>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),
    resetPassword: builder.mutation<ApiResponse<null>, { token: string; password: string; confirmPassword: string }>({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
    }),
  }),
});

export const {
  useSignUpMutation,
  useSignInMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogoutMutation,
} = authApi;
