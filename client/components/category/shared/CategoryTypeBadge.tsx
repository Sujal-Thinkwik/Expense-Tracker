import { Badge, type BadgeProps } from "@mantine/core";
import { TYPE_COLOR, TYPE_LABEL, type TransactionType } from "../category.types";

/** "Income" / "Expense" badge. */
const CategoryTypeBadge = ({ type, ...props }: { type: TransactionType } & BadgeProps) => (
  <Badge variant="light" color={TYPE_COLOR[type]} radius="sm" tt="none" {...props}>
    {TYPE_LABEL[type]}
  </Badge>
);

export default CategoryTypeBadge;
