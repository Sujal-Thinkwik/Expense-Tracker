import type {
  RecurringEntry,
  RecurringEntryInput,
} from "@/components/amount-management/recurring.types";
import { apiService } from "./api.service";
import type { ApiResponse } from "./auth.service";

const recurringApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    getRecurringEntries: builder.query<RecurringEntry[], void>({
      query: () => "/recurring-entries",
      transformResponse: (response: ApiResponse<RecurringEntry[]>) => response.data ?? [],
      providesTags: ["RecurringEntry"],
    }),
    createRecurringEntry: builder.mutation<ApiResponse<RecurringEntry>, RecurringEntryInput>({
      query: (body) => ({ url: "/recurring-entries", method: "POST", body }),
      // Category usage counts change too.
      invalidatesTags: ["RecurringEntry", "Category"],
    }),
    updateRecurringEntry: builder.mutation<
      ApiResponse<RecurringEntry>,
      RecurringEntryInput & { id: string }
    >({
      query: ({ id, ...body }) => ({ url: `/recurring-entries/${id}`, method: "PUT", body }),
      invalidatesTags: ["RecurringEntry", "Category"],
    }),
    deleteRecurringEntry: builder.mutation<ApiResponse<{ id: string }>, string>({
      query: (id) => ({ url: `/recurring-entries/${id}`, method: "DELETE" }),
      invalidatesTags: ["RecurringEntry", "Category"],
    }),
  }),
});

export const {
  useGetRecurringEntriesQuery,
  useCreateRecurringEntryMutation,
  useUpdateRecurringEntryMutation,
  useDeleteRecurringEntryMutation,
} = recurringApi;
