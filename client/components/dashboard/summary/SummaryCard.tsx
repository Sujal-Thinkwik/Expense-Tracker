import { formatCurrency } from "@/components/transaction/transaction.utils";
import { Badge, Card, Group, SimpleGrid, Skeleton, Text } from "@mantine/core";
import { IoArrowDown, IoArrowUp } from "react-icons/io5";
import type { Dashboard } from "../dashboard.types";

type SummaryCardProps = {
  summary?: Dashboard["summary"];
  loading: boolean;
};

/** Income, Expenses and Balance (all-time), each with its change vs last month. */
const SummaryCard = ({ summary, loading }: SummaryCardProps) => {
  const cards = [
    { title: "Income", amount: summary?.credit ?? 0, change: summary?.change.credit ?? null, color: "teal" },
    { title: "Expenses", amount: summary?.debit ?? 0, change: summary?.change.debit ?? null, color: "red" },
    { title: "Balance", amount: summary?.balance ?? 0, change: summary?.change.balance ?? null, color: "primary" },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
      {cards.map((item) => {
        const ArrowIcon = (item.change ?? 0) >= 0 ? IoArrowUp : IoArrowDown;

        return (
          <Card key={item.title} radius="lg" padding="lg">
            <Group justify="space-between" align="center">
              <Text fw={600} c="dimmed">
                {item.title}
              </Text>

              {!loading &&
                (item.change === null ? (
                  // Nothing last month to compare with.
                  <Badge variant="light" color="gray" radius="xl" size="md" tt="none">
                    New
                  </Badge>
                ) : (
                  <Badge
                    variant="light"
                    color={item.color}
                    radius="xl"
                    size="md"
                    tt="none"
                    leftSection={<ArrowIcon size={12} />}
                  >
                    {Math.abs(item.change)}%
                  </Badge>
                ))}
            </Group>

            {loading ? (
              <Skeleton h={34} w="65%" mt="md" radius="sm" />
            ) : (
              <Text fz={28} fw={700} mt="md" lh={1.2} ff="var(--font-roboto-mono)" c={item.amount < 0 ? "red.7" : undefined}>
                {formatCurrency(item.amount)}
              </Text>
            )}

            <Text fz="sm" c="dimmed" mt={4}>
              vs last month
            </Text>
          </Card>
        );
      })}
    </SimpleGrid>
  );
};

export default SummaryCard;
