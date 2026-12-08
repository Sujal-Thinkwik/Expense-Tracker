import type { Dashboard } from "@/components/dashboard/dashboard.types";
import { apiService } from "./api.service";
import type { ApiResponse } from "./auth.service";

const dashboardApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query<Dashboard | null, number>({
      query: (year) => ({ url: "/dashboard", params: { year } }),
      transformResponse: (response: ApiResponse<Dashboard>) => response.data ?? null,
      // Built from transactions and categories, so refresh when either changes.
      providesTags: ["Transaction", "Category"],
    }),
  }),
});

export const { useGetDashboardQuery } = dashboardApi;
