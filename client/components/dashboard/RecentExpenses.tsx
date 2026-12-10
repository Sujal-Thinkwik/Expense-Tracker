"use client";

import AppTable, { type AppTableColumn, type RowId, type SortDirection } from "@/common/AppTable";
import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import {
  type LedgerRow,
  PAYMENT_METHOD_LABEL,
  type PaymentMethod,
} from "@/components/transaction/transaction.types";
import { formatCurrency, formatDate } from "@/components/transaction/transaction.utils";
import { Badge, Button, Card, Group, Text, Title } from "@mantine/core";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IoChevronForward, IoReceiptOutline } from "react-icons/io5";

const methodColor: Record<PaymentMethod, string> = {
  CASH: "teal",
  BANK: "yellow",
  UPI: "violet",
  CARD: "red",
};

const columns: AppTableColumn<LedgerRow>[] = [
  {
    key: "category",
    header: "Category",
    render: (row) => (
      <Group gap="sm" wrap="nowrap">
        <CategoryColorDot color={row.category.color} />
        <Text fz="sm" fw={600}>
          {row.category.name}
        </Text>
      </Group>
    ),
  },
  {
    key: "note",
    header: "Note",
    maxWidth: 220,
    render: (row) => (
      <Text fz="sm" c={row.note ? undefined : "dimmed"} lineClamp={1}>
        {row.note || "—"}
      </Text>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    sortable: true,
    nowrap: true,
    render: (row) => (
      <Text fz="sm" fw={600} c="red.7">
        {formatCurrency(row.amount)}
      </Text>
    ),
  },
  {
    key: "method",
    header: "Pay",
    render: (row) => (
      <Badge variant="outline" color={methodColor[row.method]} radius="xl" tt="none">
        {PAYMENT_METHOD_LABEL[row.method]}
      </Badge>
    ),
  },
  {
    key: "date",
    header: "Date",
    nowrap: true,
    render: (row) => (
      <Text fz="sm" fw={600}>
        {formatDate(row.date)}
      </Text>
    ),
  },
];

// Clicking Amount cycles: newest first -> high to low -> low to high -> newest first.
const NEXT_SORT: Record<"none" | SortDirection, SortDirection | null> = {
  none: "desc",
  desc: "asc",
  asc: null,
};

type RecentExpensesProps = {
  rows?: LedgerRow[];
  loading: boolean;
};

/** The latest debits, with a link to the full Transaction History. */
const RecentExpenses = ({ rows = [], loading }: RecentExpensesProps) => {
  // const [selected, setSelected] = useState<RowId[]>([]);
  const [sort, setSort] = useState<SortDirection | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    return [...rows].sort((a, b) => (sort === "asc" ? a.amount - b.amount : b.amount - a.amount));
  }, [rows, sort]);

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
        data={sorted}
        columns={columns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => `${row.category.name} ${formatCurrency(row.amount)}`}
        loading={loading}
        minWidth={700}
        // selection={{ selected, onChange: setSelected }}
        sort={{
          key: sort ? "amount" : null,
          direction: sort,
          onChange: () => setSort((s) => NEXT_SORT[s ?? "none"]),
        }}
        emptyState={
          <Group justify="center" gap="xs" py={30}>
            <IoReceiptOutline size={20} color="var(--mantine-color-gray-5)" />
            <Text fz="sm" c="dimmed">
              No expenses yet
            </Text>
          </Group>
        }
      />

      {/* {selected.length > 0 && (
        <Text fz="sm" c="dimmed" mt="sm">
          {selected.length} selected
        </Text>
      )} */}
    </Card>
  );
};

export default RecentExpenses;
