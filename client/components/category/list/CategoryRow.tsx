import { Group, Table, Text } from "@mantine/core";
import { memo } from "react";
import type { Category } from "../category.types";
import type { CategoryActions } from "../hooks/useCategoryActions";
import CategoryColorDot from "../shared/CategoryColorDot";
import CategoryTypeBadge from "../shared/CategoryTypeBadge";
import CategoryRowMenu from "./CategoryRowMenu";

type CategoryRowProps = {
  category: Category;
  actions: CategoryActions;
};

/** One table row. Memoised: only re-renders when its own category changes. */
const CategoryRow = ({ category, actions }: CategoryRowProps) => (
  <Table.Tr>
    <Table.Td>
      <Group gap="sm" wrap="nowrap">
        <CategoryColorDot color={category.color} />
        <Text fw={600} fz="sm">
          {category.name}
        </Text>
      </Group>
    </Table.Td>
    <Table.Td>
      <CategoryTypeBadge type={category.type} />
    </Table.Td>
    <Table.Td maw={200}>
      <Text fz="sm" c={category.description ? undefined : "dimmed"} lineClamp={1}>
        {category.description || "—"}
      </Text>
    </Table.Td>
    <Table.Td ta="center">
      <CategoryRowMenu category={category} actions={actions} />
    </Table.Td>
  </Table.Tr>
);

export default memo(CategoryRow);
