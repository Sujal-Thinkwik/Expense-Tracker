import { Card, Group, SimpleGrid, Skeleton, Text, ThemeIcon } from "@mantine/core";
import type { IconType } from "react-icons";
import { IoArrowDownOutline, IoArrowUpOutline, IoWalletOutline } from "react-icons/io5";
import { formatCurrency } from "../transaction.utils";

type SummaryItem = { label: string; value: number; color: string; icon: IconType; hint: string };

type TransactionSummaryProps = { credit: number; debit: number; balance: number; loading?: boolean };

/** Three cards: total credit, total debit and the balance left. */
const TransactionSummary = ({ credit, debit, balance, loading = false }: TransactionSummaryProps) => {
  const items: SummaryItem[] = [
    { label: "Credit amount", value: credit, color: "teal", icon: IoArrowDownOutline, hint: "Money in" },
    { label: "Debit amount", value: debit, color: "red", icon: IoArrowUpOutline, hint: "Money out" },
    {
      label: "Balance",
      value: balance,
      color: balance < 0 ? "red" : "primary",
      icon: IoWalletOutline,
      hint: "Credit − Debit",
    },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
      {items.map(({ label, value, color, icon: Icon, hint }) => (
        <Card key={label} radius="lg" padding="lg">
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
            <Text fz={28} fw={700} mt="xs" lh={1.2} ff="var(--font-roboto-mono)" c={label === "Balance" && value < 0 ? "red" : undefined}>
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

export default TransactionSummary;
