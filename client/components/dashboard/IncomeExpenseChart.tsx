"use client";

import { LineChart } from "@mantine/charts";
import { Card, ColorSwatch, Group, Select, Text, Title } from "@mantine/core";
import { useState } from "react";
import { monthlyData } from "./dashboardData";

const ranges: Record<string, [number, number]> = {
  "Jan - Jul": [0, 7],
  "Jun - Dec": [5, 12],
  "Full year": [0, 12],
};

const series = [
  { name: "Income", color: "primary.6" },
  { name: "Expenses", color: "orange.6" },
];

const IncomeExpenseChart = () => {
  const [range, setRange] = useState("Jan - Jul");
  const [start, end] = ranges[range];

  return (
    <Card radius="lg" padding="lg" h="100%">
      <Group justify="space-between" mb="xs">
        <Title order={3} fw={600}>
          Chart
        </Title>
        <Select
          data={Object.keys(ranges)}
          value={range}
          onChange={(value) => value && setRange(value)}
          allowDeselect={false}
          size="xs"
          radius="xl"
          w={120}
          checkIconPosition="right"
          variant="filled"
        />
      </Group>

      <Group gap="lg" mb="md">
        {series.map((s) => (
          <Group key={s.name} gap={6}>
            <ColorSwatch
              color={`var(--mantine-color-${s.color.replace(".", "-")})`}
              size={12}
              withShadow={false}
            />
            <Text fz="sm" fw={500}>
              {s.name}
            </Text>
          </Group>
        ))}
      </Group>

      <LineChart
        h={240}
        data={monthlyData.slice(start, end)}
        dataKey="month"
        series={series}
        curveType="natural"
        withDots={false}
        strokeWidth={2.5}
        gridAxis="y"
        tickLine="none"
        strokeDasharray="5 5"
        valueFormatter={(value) => `₹${(value / 1000).toFixed(1)}k`}
        yAxisProps={{
          tickFormatter: (value: number) => `${value / 1000}k`,
          width: 40,
        }}
        activeDotProps={{ r: 5, strokeWidth: 2, fill: "#fff" }}
      />
    </Card>
  );
};

export default IncomeExpenseChart;
