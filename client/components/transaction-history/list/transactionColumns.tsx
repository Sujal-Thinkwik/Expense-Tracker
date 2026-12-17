import type { AppTableColumn } from "@/common/AppTable";
import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import { Group, Text } from "@mantine/core";
import type { LedgerRow, Transaction } from "@/types";
import { PAYMENT_METHOD_LABEL } from "../transaction.constants";
import { formatCurrency, formatDate } from "../transaction.utils";
import TransactionRowMenu from "./TransactionRowMenu";

const Amount = ({ value, color }: { value: number | null; color: string }) =>
  value === null ? (
    <Text fz="sm" c="gray.4">
      —
    </Text>
  ) : (
    <Text fz="sm" fw={600} c={color}>
      {formatCurrency(value)}
    </Text>
  );

/** Statement-style columns: credit and debit apart, the running balance, then the ⋮ actions. */
export const getTransactionColumns = (
  onDelete: (transaction: Transaction) => void,
): AppTableColumn<LedgerRow>[] => [
  {
    key: "date",
    header: "Date",
    nowrap: true,
    render: (row) => <Text fz="sm">{formatDate(row.date)}</Text>,
  },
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
    key: "method",
    header: "Method",
    render: (row) => (
      <Text fz="sm" c="dimmed">
        {PAYMENT_METHOD_LABEL[row.method]}
      </Text>
    ),
  },
  {
    key: "credit",
    header: "Credit",
    align: "right",
    nowrap: true,
    render: (row) => <Amount value={row.type === "CREDIT" ? row.amount : null} color="teal.7" />,
  },
  {
    key: "debit",
    header: "Debit",
    align: "right",
    nowrap: true,
    render: (row) => <Amount value={row.type === "DEBIT" ? row.amount : null} color="red.7" />,
  },
  {
    key: "balance",
    header: "Balance",
    align: "right",
    nowrap: true,
    render: (row) => (
      <Text fz="sm" fw={700} c={row.balance < 0 ? "red.7" : undefined}>
        {formatCurrency(row.balance)}
      </Text>
    ),
  },
  {
    key: "actions",
    header: "Action",
    align: "center",
    width: 120,
    render: (row) => <TransactionRowMenu transaction={row} onDelete={onDelete} />,
  },
];
