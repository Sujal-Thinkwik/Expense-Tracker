"use client";

import PageHeading from "@/common/PageHeading";
import { openConfirmModal } from "@/common/AppModal";
import {
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
} from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import { Alert, Button, Card, Group, Stack } from "@mantine/core";
import { useCallback, useMemo, useState } from "react";
import { IoAdd } from "react-icons/io5";
import { toast } from "sonner";
import type { Category, CategoryFilter } from "./category.types";
import { openCategoryForm } from "./form/CategoryForm";
import CategoryEmptyState from "./list/CategoryEmptyState";
import CategoryTable from "./list/CategoryTable";
import CategoryTableSkeleton from "./list/CategoryTableSkeleton";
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

  // Stable (useCallback) so the memoised rows don't re-render.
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

  const openAdd = () => openCategoryForm();

  const renderContent = () => {
    if (error) {
      return (
        <Alert color="red" variant="light">
          {getErrorMessage(error, "Could not load categories")}
        </Alert>
      );
    }
    if (isLoading) return <CategoryTableSkeleton />;
    if (visible.length === 0) return <CategoryEmptyState onAdd={openAdd} />;
    return <CategoryTable categories={visible} onDelete={confirmDelete} />;
  };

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
        {renderContent()}
      </Card>
    </Stack>
  );
};

export default CategoryManager;
