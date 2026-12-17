import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import { formatCurrency } from "@/components/transaction-history/transaction.utils";
import { ActionIcon, Box, Card, Group, Menu, Progress, SimpleGrid, Text } from "@mantine/core";
import { memo } from "react";
import { IoCreateOutline, IoEllipsisVertical, IoTrashOutline } from "react-icons/io5";
import type { Budget } from "@/types";
import { usageColor } from "../budget.utils";

type BudgetCardProps = {
  budget: Budget;
  onEdit: (budget: Budget) => void;
  onDelete: (budget: Budget) => void;
};

/** One category's budget: spent, remaining and a progress bar. */
const BudgetCard = ({ budget, onEdit, onDelete }: BudgetCardProps) => {
  const { amount, spent, remaining, category } = budget;
  const percent = amount > 0 ? Math.round((spent / amount) * 100) : 0;
  const color = usageColor(spent, amount);
  const over = remaining < 0;

  return (
    <Card radius="lg" padding="lg">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="sm" wrap="nowrap">
          <CategoryColorDot color={category.color} size={14} />
          <Text fw={700} truncate="end">
            {category.name}
          </Text>
        </Group>
        <Menu position="bottom-end" shadow="md" radius="md" width={170} withArrow arrowSize={8}>
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              radius="xl"
              aria-label={`Actions for ${category.name} budget`}
            >
              <IoEllipsisVertical size={16} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<IoCreateOutline size={16} />} onClick={() => onEdit(budget)}>
              Edit budget
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item
              color="red"
              leftSection={<IoTrashOutline size={16} />}
              onClick={() => onDelete(budget)}
            >
              Delete budget
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>

      <SimpleGrid cols={2} mt="md">
        <Box>
          <Text fz="xs" fw={600} c="dimmed" mb={5} tt="uppercase">
            Spent
          </Text>
          <Text fz="lg"  fw={700}>
            {formatCurrency(spent)}
          </Text>
        </Box>
        <Box ta="right">
          <Text fz="xs" fw={600} c="dimmed" mb={5} tt="uppercase">
            {over ? "Over by" : "Remaining"}
          </Text>
          <Text fz="lg" fw={700} c={over ? "red.7" : "teal.7"}>
            {formatCurrency(Math.abs(remaining))}
          </Text>
        </Box>
      </SimpleGrid>

      <Progress value={Math.min(percent, 100)} color={color} size="lg" radius="xl" mt="md" />

      <Group justify="space-between" mt={8}>
        <Text fz="sm" c="dimmed">
          of {formatCurrency(amount)}
        </Text>
        <Text fz="sm" fw={600} c={`${color}.7`}>
          {percent}% used
        </Text>
      </Group>
    </Card>
  );
};

export default memo(BudgetCard);
