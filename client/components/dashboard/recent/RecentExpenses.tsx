"use client";

import { openConfirmModal } from "@/common/AppModal";
import AppTable, { type AppTableColumn, type SortDirection } from "@/common/AppTable";
import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import TransactionRowMenu from "@/components/transaction-history/list/TransactionRowMenu";
import type { LedgerRow, PaymentMethod, Transaction } from "@/types";
import { PAYMENT_METHOD_LABEL } from "@/components/transaction-history/transaction.constants";
import { formatCurrency, formatDate } from "@/components/transaction-history/transaction.utils";
import { getErrorMessage } from "@/services/getErrorMessage";
import { useDeleteTransactionMutation } from "@/services/transaction.service";
import { Badge, Button, Card, Group, Text, Title } from "@mantine/core";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { IoChevronForward, IoReceiptOutline } from "react-icons/io5";
import { toast } from "sonner";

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
  const [sort, setSort] = useState<SortDirection | null>(null);
  const [deleteTransaction] = useDeleteTransactionMutation();

  const confirmDelete = useCallback(
    (transaction: Transaction) =>
      openConfirmModal({
        title: "Delete transaction",
        message: (
          <>
            Delete the expense of <b>{formatCurrency(transaction.amount)}</b> ({transaction.category.name},{" "}
            {formatDate(transaction.date)})? Balances after it will change. This can&apos;t be undone.
          </>
        ),
        confirmLabel: "Delete",
        color: "red",
        onConfirm: async () => {
          try {
            const response = await deleteTransaction(transaction.id).unwrap();
            toast.success(response.message);
          } catch (error) {
            toast.error(getErrorMessage(error, "Could not delete the transaction"));
            throw error;
          }
        },
      }),
    [deleteTransaction],
  );

  const tableColumns = useMemo<AppTableColumn<LedgerRow>[]>(
    () => [
      ...columns,
      {
        key: "actions",
        header: "Action",
        align: "center",
        width: 120,
        render: (row) => <TransactionRowMenu transaction={row} onDelete={confirmDelete} />,
      },
    ],
    [confirmDelete],
  );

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
        columns={tableColumns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => `${row.category.name} ${formatCurrency(row.amount)}`}
        loading={loading}
        minWidth={780}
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
    </Card>
  );
};

export default RecentExpenses;
