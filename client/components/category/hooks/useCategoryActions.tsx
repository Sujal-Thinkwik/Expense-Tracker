"use client";

import { openConfirmModal } from "@/common/AppModal";
import { useDeleteCategoryMutation } from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import type { Category } from "../category.types";
import { openCategoryDetails } from "../details/CategoryDetails";
import { openCategoryForm } from "../form/CategoryForm";

/** The table's row actions. The callbacks are stable, so memoised rows don't re-render. */
const useCategoryActions = () => {
  const [deleteCategory] = useDeleteCategoryMutation();

  const remove = useCallback(
    (category: Category) =>
      openConfirmModal({
        title: "Delete category",
        message: (
          <>
            Delete <b>{category.name}</b>? This can&apos;t be undone.
          </>
        ),
        confirmLabel: "Delete",
        color: "red",
        onConfirm: async () => {
          try {
            const response = await deleteCategory(category.id).unwrap();
            toast.success(response.message);
          } catch (error) {
            toast.error(getErrorMessage(error, "Could not delete the category"));
            throw error; // keep the dialog open
          }
        },
      }),
    [deleteCategory],
  );

  return useMemo(
    () => ({
      add: () => openCategoryForm(),
      view: openCategoryDetails,
      edit: openCategoryForm,
      remove,
    }),
    [remove],
  );
};

export type CategoryActions = ReturnType<typeof useCategoryActions>;

export default useCategoryActions;
