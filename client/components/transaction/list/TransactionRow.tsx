import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import { Group, Table, Text } from "@mantine/core";
import { memo } from "react";
import { type LedgerRow, PAYMENT_METHOD_LABEL } from "../transaction.types";
import { formatCurrency, formatDate } from "../transaction.utils";

const Amount = ({ value, color }: { value: number | null; color: string }) =>
  value === null ? (
    <Text fz="sm" c="gray.4" ta="right">
      —
    </Text>
  ) : (
    <Text fz="sm" fw={600} c={color} ta="right" style={{ whiteSpace: "nowrap" }}>
      {formatCurrency(value)}
    </Text>
  );

/** One ledger line: credit and debit in their own columns, then the running balance. */
const TransactionRow = ({ row }: { row: LedgerRow }) => {
  const isCredit = row.type === "CREDIT";
  return (
    <Table.Tr>
      <Table.Td style={{ whiteSpace: "nowrap" }}>
        <Text fz="sm">{formatDate(row.date)}</Text>
      </Table.Td>
      <Table.Td>
        <Group gap="sm" wrap="nowrap">
          <CategoryColorDot color={row.category.color} />
          <Text fz="sm" fw={600}>
            {row.category.name}
          </Text>
        </Group>
      </Table.Td>
      <Table.Td maw={220}>
        <Text fz="sm" c={row.note ? undefined : "dimmed"} lineClamp={1}>
          {row.note || "—"}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text fz="sm" c="dimmed">
          {PAYMENT_METHOD_LABEL[row.method]}
        </Text>
      </Table.Td>
      <Table.Td>
        <Amount value={isCredit ? row.amount : null} color="teal.7" />
      </Table.Td>
      <Table.Td>
        <Amount value={isCredit ? null : row.amount} color="red.7" />
      </Table.Td>
      <Table.Td>
        <Text fz="sm" fw={700} ta="right" c={row.balance < 0 ? "red.7" : undefined} style={{ whiteSpace: "nowrap" }}>
          {formatCurrency(row.balance)}
        </Text>
      </Table.Td>
    </Table.Tr>
  );
};

export default memo(TransactionRow);
