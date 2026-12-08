import { Group, SegmentedControl, Text } from "@mantine/core";
import { memo } from "react";
import { type CategoryFilter, TYPE_OPTIONS } from "../category.types";

const FILTER_OPTIONS = [{ value: "ALL", label: "All" }, ...TYPE_OPTIONS];
const FILTER_STYLES = { control: { minWidth: 100 } };

type CategoryToolbarProps = {
  count: number;
  filter: CategoryFilter;
  onFilterChange: (filter: CategoryFilter) => void;
};

/** Count of shown categories and the All / Income / Expense filter. */
const CategoryToolbar = ({ count, filter, onFilterChange }: CategoryToolbarProps) => (
  <Group justify="space-between" mb="md">
    <Text fw={600}>
      {count} {count === 1 ? "category" : "categories"}
    </Text>
    <SegmentedControl
      size="xs"
      radius="md"
      value={filter}
      onChange={(value) => onFilterChange(value as CategoryFilter)}
      data={FILTER_OPTIONS}
      styles={FILTER_STYLES}
    />
  </Group>
);

export default memo(CategoryToolbar);
