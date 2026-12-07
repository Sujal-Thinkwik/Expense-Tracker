import { Badge, Card, Group, SimpleGrid, Text, ThemeIcon } from "@mantine/core";
import type { IconType } from "react-icons";
import {
  IoArrowDown,
  IoArrowDownCircleOutline,
  IoArrowUp,
  IoArrowUpCircleOutline,
  IoWalletOutline,
} from "react-icons/io5";
import { formatCurrency, summaryData } from "./dashboardData";

// Icon, accent colour and whether a rise is good news, per card.
const cardStyle: Record<string, { icon: IconType; color: string; upIsGood: boolean }> = {
  Income: { icon: IoArrowDownCircleOutline, color: "teal", upIsGood: true },
  Expenses: { icon: IoArrowUpCircleOutline, color: "red", upIsGood: false },
  Balance: { icon: IoWalletOutline, color: "primary", upIsGood: true },
};

const SummaryCard = () => {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
      {summaryData.map((item) => {
        const { icon: Icon, color, upIsGood } = cardStyle[item.title];
        const isUp = item.trend === "up";
        const isGood = isUp === upIsGood;
        const ArrowIcon = isUp ? IoArrowUp : IoArrowDown;

        return (
          <Card key={item.title} radius="lg" padding="lg">
            <Group justify="space-between" align="center">
              <Group gap="sm">
                <Text fw={600} c="dimmed">
                  {item.title}
                </Text>
              </Group>

              <Badge
                variant="light"
                color={color}
                radius="xl"
                size="md"
                tt="none"
                leftSection={<ArrowIcon size={12} />}
              >
                {item.change}%
              </Badge>
            </Group>

            <Text fz={28} fw={700} mt="md" ff="var(--font-geist-mono)" lh={1.2}>
              {formatCurrency(item.amount)}
            </Text>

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
