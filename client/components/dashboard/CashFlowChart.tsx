"use client";

import { DonutChart } from "@mantine/charts";
import { Card, Center, ColorSwatch, Group, Select, Text, Title } from "@mantine/core";
import { useState } from "react";
import { cashFlowByMonth, formatCurrency } from "./dashboardData";

const CashFlowChart = () => {
  const months = Object.keys(cashFlowByMonth);
  const [month, setMonth] = useState("Jun");
  const flow = cashFlowByMonth[month];

  const data = [
    { name: "Balance", value: flow.balance, color: "primary.6" },
    { name: "Borrow", value: flow.borrow, color: "yellow.5" },
    { name: "Debt", value: flow.debt, color: "orange.6" },
  ];

  return (
    <Card radius="lg" padding="lg" h="100%">
      <Group justify="space-between">
        <Title order={3} fw={600}>
          Cash flow
        </Title>
        <Select
          data={months}
          value={month}
          onChange={(value) => value && setMonth(value)}
          allowDeselect={false}
          size="xs"
          radius="xl"
          w={80}
          checkIconPosition="right"
          variant="filled"
        />
      </Group>

      <Center flex={1} py="md">
        <DonutChart
          data={data}
          size={190}
          thickness={34}
          paddingAngle={2}
          strokeWidth={0}
          valueFormatter={formatCurrency}
          tooltipDataSource="segment"
          styles={{
            tooltip:{
              width: "220px",
            }
          }}
        />
      </Center>

      <Group justify="center" gap="lg">
        {data.map((item) => (
          <Group key={item.name} gap={6}>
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
    </Card>
  );
};

export default CashFlowChart;
