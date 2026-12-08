"use client";

import PageHeading from "@/common/PageHeading";
import { openConfirmModal } from "@/common/AppModal";
import AppTable from "@/common/AppTable";
import {
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
} from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import { Button, Card, Group, Stack } from "@mantine/core";
import { useCallback, useMemo, useState } from "react";
import { IoAdd } from "react-icons/io5";
import { toast } from "sonner";
import type { Category, CategoryFilter } from "./category.types";
import { openCategoryForm } from "./form/CategoryForm";
import CategoryEmptyState from "./list/CategoryEmptyState";
import { getCategoryColumns } from "./list/categoryColumns";
import CategoryToolbar from "./list/CategoryToolbar";

/** Category page: heading, filter and the category table. */
const CategoryManager = () => {
  const { data: categories, isLoading, error } = useGetCategoriesQuery();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [filter, setFilter] = useState<CategoryFilter>("ALL");

  const visible = useMemo(() => {
    const all = categories ?? [];
    return filter === "ALL" ? all : all.filter((c) => c.type === filter);
  }, [categories, filter]);

  // Stable (useCallback), so the columns below and the memoised rows stay the same.
  const confirmDelete = useCallback(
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

  const columns = useMemo(() => getCategoryColumns(confirmDelete), [confirmDelete]);

  const openAdd = () => openCategoryForm();

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <PageHeading
          title="Category"
          description="Group your income and expenses, e.g. Salary, Rent or Groceries."
          breadcrumbs={[{ label: "Category" }]}
        />
        <Button leftSection={<IoAdd size={18} />} radius="md" onClick={openAdd}>
          Add category
        </Button>
      </Group>

      <Card radius="lg" padding="lg">
        <CategoryToolbar count={visible.length} filter={filter} onFilterChange={setFilter} />
        <AppTable
          data={visible}
          columns={columns}
          getRowId={(category) => category.id}
          loading={isLoading}
          loadingRows={3}
          error={error ? getErrorMessage(error, "Could not load categories") : null}
          emptyState={<CategoryEmptyState onAdd={openAdd} />}
        />
      </Card>
    </Stack>
  );
};

export default CategoryManager;
