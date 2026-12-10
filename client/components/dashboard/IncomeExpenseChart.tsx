"use client";

import { LineChart } from "@mantine/charts";
import { Card, ColorSwatch, Group, Select, Skeleton, Text, Title } from "@mantine/core";
import { useMemo, useState } from "react";
import type { Dashboard } from "./dashboard.types";

// Month ranges of the selected year. "This month" shows each day of the current month instead.
const THIS_MONTH = "This month";
const ranges: Record<string, [number, number]> = {
  "Jan - Jul": [0, 7],
  "Jun - Dec": [5, 12],
  "Full year": [0, 12],
};
const rangeOptions = [THIS_MONTH, ...Object.keys(ranges)];

const series = [
  { name: "Income", color: "primary.6" },
  { name: "Expenses", color: "orange.6" },
];

type IncomeExpenseChartProps = {
  monthly?: Dashboard["monthly"];
  thisMonth?: Dashboard["thisMonth"];
  loading: boolean;
};

/** Income vs expenses: per month of the selected year, or per day of this month. */
const IncomeExpenseChart = ({ monthly, thisMonth, loading }: IncomeExpenseChartProps) => {
  const [range, setRange] = useState("Full year");

  // The API sends credit/debit; the chart labels them Income/Expenses.
  // "month" is the x-axis label: "Jan" for a month, "5 Dec" for a day.
  const data = useMemo(() => {
    if (range === THIS_MONTH) {
      return (thisMonth?.days ?? []).map((d) => ({ month: d.day, Income: d.credit, Expenses: d.debit }));
    }
    const [start, end] = ranges[range];
    return (monthly ?? [])
      .slice(start, end)
      .map((m) => ({ month: m.month, Income: m.credit, Expenses: m.debit }));
  }, [range, monthly, thisMonth]);

  return (
    <Card radius="lg" padding="lg" h="100%">
      <Group justify="space-between" mb="xs">
        <Title order={3} fw={600}>
          Income vs expenses
        </Title>
        <Select
          data={rangeOptions}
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

      {/* <Group gap="lg" mb="md">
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
      </Group> */}

      {loading ? (
        <Skeleton h={240} radius="md" />
      ) : (
        <LineChart
          h={240}
          data={data}
          dataKey="month"
          series={series}
          curveType="monotone"
          // withDots={false}
          strokeWidth={2.5}
          gridAxis="y"
          withLegend
          tickLine="none"
          strokeDasharray="5 5"
          // legendProps={{ position: 'left' }}
          valueFormatter={(value) => `₹${(value / 1000).toFixed(1)}k`}
          yAxisProps={{
            tickFormatter: (value: number) => `${value / 1000}k`,
            width: 40,
          }}
          activeDotProps={{ r: 5, strokeWidth: 2, fill: "#fff" }}
        />
      )}
    </Card>
  );
};

export default IncomeExpenseChart;
