import { formatCurrency } from "@/components/transaction/transaction.utils";
import { Card, Group, SimpleGrid, Skeleton, Text, ThemeIcon } from "@mantine/core";
import type { IconType } from "react-icons";
import { IoCardOutline, IoPieChartOutline, IoWalletOutline } from "react-icons/io5";
import type { BudgetTotals } from "../budget.types";

type Item = { label: string; value: number; color: string; icon: IconType; hint: string };

/** Three cards for the month: total budget, spent and remaining. */
const BudgetSummary = ({ totals, loading }: { totals?: BudgetTotals; loading: boolean }) => {
  const { budget = 0, spent = 0, remaining = 0 } = totals ?? {};
  const over = remaining < 0;

  const items: Item[] = [
    { label: "Total budget", value: budget, color: "primary", icon: IoPieChartOutline, hint: "Across all categories" },
    { label: "Spent", value: spent, color: "orange", icon: IoCardOutline, hint: "So far this month" },
    {
      label: over ? "Over budget" : "Remaining",
      value: Math.abs(remaining),
      color: over ? "red" : "teal",
      icon: IoWalletOutline,
      hint: over ? "Spent more than planned" : "Left to spend",
    },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
      {items.map(({ label, value, color, icon: Icon, hint }) => (
        <Card key={hint} radius="lg" padding="lg">
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Text fw={600} c="dimmed">
              {label}
            </Text>
            <ThemeIcon variant="light" color={color} radius="md" size={36}>
              <Icon size={18} />
            </ThemeIcon>
          </Group>
          {loading ? (
            <Skeleton h={31} w="60%" mt="xs" radius="sm" />
          ) : (
            <Text fz={28} fw={700} mt="xs" lh={1.2} ff="var(--font-roboto-mono)" c={color === "red" ? "red.7" : undefined}>
              {formatCurrency(value)}
            </Text>
          )}
          <Text fz="sm" c="dimmed" mt={4}>
            {hint}
          </Text>
        </Card>
      ))}
    </SimpleGrid>
  );
};

export default BudgetSummary;
