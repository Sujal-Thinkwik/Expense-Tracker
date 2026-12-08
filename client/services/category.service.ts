import type {
  Category,
  CategoryInput,
  TransactionType,
} from "@/components/category/category.types";
import { apiService } from "./api.service";
import type { ApiResponse } from "./auth.service";

const categoryApi = apiService.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], TransactionType | void>({
      query: (type) => ({ url: "/categories", params: type ? { type } : undefined }),
      transformResponse: (response: ApiResponse<Category[]>) => response.data ?? [],
      providesTags: ["Category"],
    }),
    createCategory: builder.mutation<ApiResponse<Category>, CategoryInput>({
      query: (body) => ({ url: "/categories", method: "POST", body }),
      invalidatesTags: ["Category"],
    }),
    updateCategory: builder.mutation<ApiResponse<Category>, CategoryInput & { id: string }>({
      query: ({ id, ...body }) => ({ url: `/categories/${id}`, method: "PUT", body }),
      // Transactions show the category's name and colour, so refresh them too.
      invalidatesTags: ["Category", "Transaction", "Budget"],
    }),
    deleteCategory: builder.mutation<ApiResponse<{ id: string }>, string>({
      query: (id) => ({ url: `/categories/${id}`, method: "DELETE" }),
      // Deleting a category also deletes its budget.
      invalidatesTags: ["Category", "Budget"],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
