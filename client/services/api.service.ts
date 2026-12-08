import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/store";
import { SET_AUTH_TOKEN, SET_AUTH_USER } from "@/store/app/auth.slice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    import.meta.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://localhost:5000/api/v1",
  prepareHeaders: (headers, { getState }) => {
    // Send the signed-in user's access token with every request.
    // getState is a function: call it to read the current Redux state.
    const token = (getState() as RootState)?.app?.auth?.token;
    if (token?.access) {
      headers.set("Authorization", `Bearer ${token.access}`);
    } else {
      headers.delete("Authorization");
    }
    return headers;
  },
});

type RefreshResponse = {
  data?: { token: { accessToken: string; refreshToken: string; tokenExpiry: number } };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * redux-persist loads the saved login from localStorage asynchronously.
 * Requests made right after a page refresh wait for it (up to 2s), so they
 * don't go out without the token.
 */
const waitForRehydration = async (getState: () => unknown) => {
  for (let i = 0; i < 100; i++) {
    if ((getState() as RootState).app?._persist?.rehydrated) return;
    await sleep(20);
  }
};

const errorCode = (error: FetchBaseQueryError | undefined) =>
  (error?.data as { error?: string } | undefined)?.error;

// Only one refresh at a time: requests that fail together share it.
let refreshInFlight: Promise<boolean> | null = null;

/** Clears the saved login and sends the user to the sign-in page. */
const endSession = (dispatch: (action: unknown) => unknown) => {
  dispatch(SET_AUTH_USER(null));
  dispatch(SET_AUTH_TOKEN({ access: "", refresh: "", expires: "" }));
  dispatch(apiService.util.resetApiState());
  if (typeof window !== "undefined" && window.location.pathname !== "/signin") {
    window.location.replace("/signin");
  }
};

/**
 * Like fetchBaseQuery, but when the access token has expired it swaps the
 * refresh token for a new pair (POST /auth/refresh) and retries once.
 * If that fails too, the user is signed out.
 */
export const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  await waitForRehydration(api.getState);

  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && errorCode(result.error) === "TOKEN_EXPIRED") {
    refreshInFlight ??= (async () => {
      const refreshToken = (api.getState() as RootState).app.auth.token.refresh;
      if (!refreshToken) return false;

      const refreshed = await rawBaseQuery(
        { url: "/auth/refresh", method: "POST", body: { refreshToken } },
        api,
        extraOptions,
      );
      const token = (refreshed.data as RefreshResponse | undefined)?.data?.token;
      if (!token) return false;

      api.dispatch(
        SET_AUTH_TOKEN({
          access: token.accessToken,
          refresh: token.refreshToken,
          expires: token.tokenExpiry,
        }),
      );
      return true;
    })().finally(() => {
      refreshInFlight = null;
    });

    if (await refreshInFlight) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      endSession(api.dispatch);
    }
  } else if (result.error?.status === 401 && errorCode(result.error) === "SESSION_ENDED") {
    // Logged out elsewhere (e.g. on another device).
    endSession(api.dispatch);
  }

  return result;
};

const tags = ["GET_ALL_REPO", "Category", "Transaction", "Budget"];

export const apiService = createApi({
  baseQuery,
  tagTypes: tags,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
