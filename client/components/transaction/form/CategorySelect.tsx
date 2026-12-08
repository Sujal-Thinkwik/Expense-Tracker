"use client";

import type { TransactionType } from "@/components/category/category.types";
import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import { useGetCategoriesQuery } from "@/services/category.service";
import { Group, Select, Text } from "@mantine/core";
import { useMemo } from "react";

type CategorySelectProps = {
  type: TransactionType;
  value: string;
  onChange: (id: string) => void;
  error?: string;
  withAsterisk?: boolean;
};

/** Picks one of the user's categories of the given type (credit or debit). */
const CategorySelect = ({ type, value, onChange, error, withAsterisk }: CategorySelectProps) => {
  // Reuses the cached category list from the Category page.
  const { data: categories = [], isLoading } = useGetCategoriesQuery();

  const options = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  );
  const colorById = useMemo(
    () => Object.fromEntries(options.map((c) => [c.id, c.color])),
    [options],
  );

  return (
    <Select
      label="Category"
      placeholder={isLoading ? "Loading…" : "Choose a category"}
      withAsterisk={withAsterisk}
      data={options.map((c) => ({ value: c.id, label: c.name }))}
      value={value || null}
      onChange={(id) => onChange(id ?? "")}
      searchable
      nothingFoundMessage={`No ${type === "CREDIT" ? "credit" : "debit"} categories yet — add one on the Category page`}
      leftSection={value ? <CategoryColorDot color={colorById[value] ?? "gray"} /> : undefined}
      renderOption={({ option }) => (
        <Group gap="sm" wrap="nowrap">
          <CategoryColorDot color={colorById[option.value] ?? "gray"} />
          <Text fz="sm">{option.label}</Text>
        </Group>
      )}
      error={error}
      comboboxProps={{ withinPortal: true }}
    />
  );
};

export default CategorySelect;
