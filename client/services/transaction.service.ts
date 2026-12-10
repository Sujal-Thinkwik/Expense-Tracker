import type {
  LedgerRow,
  Transaction,
  TransactionInput,
  TransactionListParams,
  TransactionSummary,
} from "@/components/transaction/transaction.types";
import { apiService } from "./api.service";
import type { ApiResponse } from "./auth.service";

export type TransactionPage = {
  items: LedgerRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

const EMPTY_PAGE: TransactionPage = {
  items: [],
  pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
};

const transactionApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    // Totals for the summary cards.
    getTransactionSummary: builder.query<TransactionSummary, void>({
      query: () => "/transactions/summary",
      transformResponse: (response: ApiResponse<TransactionSummary>) =>
        response.data ?? { credit: 0, debit: 0, balance: 0 },
      providesTags: ["Transaction"],
    }),
    // One page of the table; filtering, search and paging happen on the server.
    getTransactions: builder.query<TransactionPage, TransactionListParams>({
      query: ({ type, search, page, limit }) => ({
        url: "/transactions",
        params: {
          ...(type ? { type } : {}),
          ...(search ? { search } : {}),
          page,
          limit,
        },
      }),
      transformResponse: (response: ApiResponse<TransactionPage>) => response.data ?? EMPTY_PAGE,
      providesTags: ["Transaction"],
    }),
    // Refreshes both the cards and the table.
    createTransaction: builder.mutation<ApiResponse<Transaction>, TransactionInput>({
      query: (body) => ({ url: "/transactions", method: "POST", body }),
      // Budgets show how much was spent, so refresh them too.
      invalidatesTags: ["Transaction", "Budget"],
    }),
    // PATCH: only the changed fields; refreshes the cards, table, dashboard and budgets.
    updateTransaction: builder.mutation<
      ApiResponse<Transaction>,
      Partial<TransactionInput> & { id: string }
    >({
      query: ({ id, ...changes }) => ({ url: `/transactions/${id}`, method: "PATCH", body: changes }),
      invalidatesTags: ["Transaction", "Budget"],
    }),
    deleteTransaction: builder.mutation<ApiResponse<{ id: string }>, string>({
      query: (id) => ({ url: `/transactions/${id}`, method: "DELETE" }),
      invalidatesTags: ["Transaction", "Budget"],
    }),
  }),
});

export const {
  useGetTransactionSummaryQuery,
  useGetTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionApi;
