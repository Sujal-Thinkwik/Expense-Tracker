import type { AppTableColumn } from "@/common/AppTable";
import { Group, Text } from "@mantine/core";
import type { Category } from "../category.types";
import CategoryColorDot from "../shared/CategoryColorDot";
import CategoryTypeBadge from "../shared/CategoryTypeBadge";
import CategoryRowMenu from "./CategoryRowMenu";

/** Columns of the category table. Wrap the call in useMemo. */
export const getCategoryColumns = (
  onDelete: (category: Category) => void,
): AppTableColumn<Category>[] => [
  {
    key: "name",
    header: "Name",
    render: (category) => (
      <Group gap="sm" wrap="nowrap">
        <CategoryColorDot color={category.color} />
        <Text fw={600} fz="sm">
          {category.name}
        </Text>
      </Group>
    ),
  },
  {
    key: "type",
    header: "Type",
    render: (category) => <CategoryTypeBadge type={category.type} />,
  },
  {
    key: "description",
    header: "Description",
    maxWidth: 200,
    render: (category) => (
      <Text fz="sm" c={category.description ? undefined : "dimmed"} lineClamp={1}>
        {category.description || "—"}
      </Text>
    ),
  },
  {
    key: "action",
    header: "Action",
    align: "center",
    width: 120,
    render: (category) => <CategoryRowMenu category={category} onDelete={onDelete} />,
  },
];
