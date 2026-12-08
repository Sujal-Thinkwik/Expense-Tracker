"use client";

import AppTable, { type AppTableColumn, type RowId, type SortDirection } from "@/common/AppTable";
import { Badge, Button, Card, Group, Text, Title } from "@mantine/core";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IoChevronForward } from "react-icons/io5";
import {
  type Classify,
  type Expense,
  type PayMethod,
  formatCurrency,
  recentExpenses,
} from "./dashboardData";

const payColor: Record<PayMethod, string> = {
  Cash: "teal",
  Credit: "red",
  Bank: "yellow",
  UPI: "violet",
};

const classifyColor: Record<Classify, string> = {
  Minimum: "yellow",
  Standard: "green",
  Waste: "red",
  Essential: "primary",
};

const columns: AppTableColumn<Expense>[] = [
  {
    key: "name",
    header: "Name",
    render: (expense) => (
      <Text fz="sm" fw={600}>
        {expense.name}
      </Text>
    ),
  },
  {
    key: "price",
    header: "Price",
    sortable: true,
    nowrap: true,
    render: (expense) => (
      <Text fz="sm" fw={600} ff="var(--font-geist-mono)">
        {formatCurrency(expense.price)}
      </Text>
    ),
  },
  {
    key: "pay",
    header: "Pay",
    render: (expense) => (
      <Badge variant="outline" color={payColor[expense.pay]} radius="xl" tt="none">
        {expense.pay}
      </Badge>
    ),
  },
  {
    key: "classify",
    header: "Classify",
    render: (expense) => (
      <Badge variant="light" color={classifyColor[expense.classify]} radius="sm" tt="none">
        {expense.classify}
      </Badge>
    ),
  },
  {
    key: "time",
    header: "Time",
    nowrap: true,
    render: (expense) => (
      <Text fz="sm" fw={600}>
        {expense.time}
      </Text>
    ),
  },
  {
    key: "details",
    header: "",
    render: () => (
      <Button variant="subtle" color="gray" size="compact-xs" rightSection={<IoChevronForward />}>
        Details
      </Button>
    ),
  },
];

// Clicking Price cycles: unsorted -> high to low -> low to high -> unsorted.
const NEXT_SORT: Record<"none" | SortDirection, SortDirection | null> = {
  none: "desc",
  desc: "asc",
  asc: null,
};

const RecentExpenses = () => {
  const [selected, setSelected] = useState<RowId[]>([]);
  const [sort, setSort] = useState<SortDirection | null>(null);

  const rows = useMemo(() => {
    if (!sort) return recentExpenses;
    return [...recentExpenses].sort((a, b) =>
      sort === "asc" ? a.price - b.price : b.price - a.price,
    );
  }, [sort]);

  return (
    <Card radius="lg" padding="lg">
      <Group justify="space-between" mb="md">
        <Title order={3} fw={600}>
          Recent expenses
        </Title>
        <Button
          component={Link}
          href="/transaction-history"
          variant="light"
          color="gray"
          radius="xl"
          size="xs"
          rightSection={<IoChevronForward />}
        >
          See all
        </Button>
      </Group>

      <AppTable
        data={rows}
        columns={columns}
        getRowId={(expense) => expense.id}
        getRowLabel={(expense) => expense.name}
        minWidth={760}
        selection={{ selected, onChange: setSelected }}
        sort={{
          key: sort ? "price" : null,
          direction: sort,
          onChange: () => setSort((s) => NEXT_SORT[s ?? "none"]),
        }}
      />

      {selected.length > 0 && (
        <Text fz="sm" c="dimmed" mt="sm">
          {selected.length} selected
        </Text>
      )}
    </Card>
  );
};

export default RecentExpenses;
