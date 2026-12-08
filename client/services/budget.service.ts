import type { BudgetMonth } from "@/components/budget/budget.types";
import { apiService } from "./api.service";
import type { ApiResponse } from "./auth.service";

const budgetApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    /** Budgets with spent / remaining for a month ("YYYY-MM"); leave out for this month. */
    getBudgets: builder.query<BudgetMonth | null, string | void>({
      query: (month) => ({ url: "/budgets", params: month ? { month } : undefined }),
      transformResponse: (response: ApiResponse<BudgetMonth>) => response.data ?? null,
      providesTags: ["Budget"],
    }),
    createBudget: builder.mutation<ApiResponse<{ id: string }>, { categoryId: string; amount: number }>({
      query: (body) => ({ url: "/budgets", method: "POST", body }),
      invalidatesTags: ["Budget"],
    }),
    updateBudget: builder.mutation<ApiResponse<{ id: string }>, { id: string; amount: number }>({
      query: ({ id, amount }) => ({ url: `/budgets/${id}`, method: "PUT", body: { amount } }),
      invalidatesTags: ["Budget"],
    }),
    deleteBudget: builder.mutation<ApiResponse<{ id: string }>, string>({
      query: (id) => ({ url: `/budgets/${id}`, method: "DELETE" }),
      invalidatesTags: ["Budget"],
    }),
  }),
});

export const {
  useGetBudgetsQuery,
  useCreateBudgetMutation,
  useUpdateBudgetMutation,
  useDeleteBudgetMutation,
} = budgetApi;
