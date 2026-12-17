"use client";

import { formatCurrency } from "@/components/transaction/transaction.utils";
import { DonutChart } from "@mantine/charts";
import { Card, Center, ColorSwatch, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import { IoPieChartOutline } from "react-icons/io5";
import type { Dashboard } from "../dashboard.types";

// Show the biggest few; the rest are added together as "Other".
const MAX_SLICES = 5;

type SpendingByCategoryChartProps = {
  byCategory?: Dashboard["byCategory"];
  year?: number;
  loading: boolean;
};

/** Donut of where the year's money went, by category. */
const SpendingByCategoryChart = ({ byCategory = [], year, loading }: SpendingByCategoryChartProps) => {
  const top = byCategory.slice(0, MAX_SLICES);
  const otherTotal = byCategory.slice(MAX_SLICES).reduce((sum, c) => sum + c.spent, 0);

  const data = [
    ...top.map((c) => ({ name: c.name, value: c.spent, color: `${c.color}.6` })),
    ...(otherTotal > 0 ? [{ name: "Other", value: otherTotal, color: "gray.5" }] : []),
  ];
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card radius="lg" padding="lg" h="100%">
      <Title order={3} fw={600}>
        Spending by category
      </Title>
      {year && (
        <Text fz="sm" c="dimmed">
          {year}
        </Text>
      )}

      {loading ? (
        <Center flex={1} py="md">
          <Skeleton h={190} w={190} circle />
        </Center>
      ) : data.length === 0 ? (
        <Stack flex={1} align="center" justify="center" gap="xs" py="xl">
          <IoPieChartOutline size={36} color="var(--mantine-color-gray-5)" />
          <Text fz="sm" c="dimmed" ta="center">
            No spending recorded this year
          </Text>
        </Stack>
      ) : (
        <>
          <Center flex={1} py="md">
            <DonutChart
              data={data}
              size={190}
              thickness={34}
              paddingAngle={2}
              strokeWidth={0}
              valueFormatter={formatCurrency}
              tooltipDataSource="segment"
              chartLabel={formatCurrency(total)}
              styles={{ tooltip: { width: "250px" } }}
            />
          </Center>

          <Group justify="center" gap="md">
            {data.map((item) => (
              <Group key={item.name} gap={6} wrap="nowrap">
                <ColorSwatch
                  color={`var(--mantine-color-${item.color.replace(".", "-")})`}
                  size={12}
                  withShadow={false}
                />
                <Text fz="sm" fw={500}>
                  {item.name}
                </Text>
              </Group>
            ))}
          </Group>
        </>
      )}
    </Card>
  );
};

export default SpendingByCategoryChart;
