"use client";

import PageHeading from "@/common/PageHeading";
import { useGetCategoriesQuery } from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import { Alert, Button, Card, Group, Stack } from "@mantine/core";
import { useMemo, useState } from "react";
import { IoAdd } from "react-icons/io5";
import type { CategoryFilter } from "./category.types";
import useCategoryActions from "./hooks/useCategoryActions";
import CategoryEmptyState from "./list/CategoryEmptyState";
import CategoryTable from "./list/CategoryTable";
import CategoryTableSkeleton from "./list/CategoryTableSkeleton";
import CategoryToolbar from "./list/CategoryToolbar";

/** Category page: heading, filter and the category table. */
const CategoryManager = () => {
  const { data: categories, isLoading, error } = useGetCategoriesQuery();
  const actions = useCategoryActions();
  const [filter, setFilter] = useState<CategoryFilter>("ALL");

  const visible = useMemo(() => {
    const all = categories ?? [];
    return filter === "ALL" ? all : all.filter((c) => c.type === filter);
  }, [categories, filter]);

  const renderContent = () => {
    if (error) {
      return (
        <Alert color="red" variant="light">
          {getErrorMessage(error, "Could not load categories")}
        </Alert>
      );
    }
    if (isLoading) return <CategoryTableSkeleton />;
    if (visible.length === 0) return <CategoryEmptyState onAdd={actions.add} />;
    return <CategoryTable categories={visible} actions={actions} />;
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <PageHeading
          title="Category"
          description="Group your income and expenses, e.g. Salary, Rent or Groceries."
          breadcrumbs={[{ label: "Category" }]}
        />
        <Button leftSection={<IoAdd size={18} />} radius="md" onClick={actions.add}>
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
