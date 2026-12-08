import { Table } from "@mantine/core";
import type { LedgerRow } from "../transaction.types";
import TransactionRow from "./TransactionRow";

/** Statement-style table, newest first. */
const TransactionTable = ({ rows }: { rows: LedgerRow[] }) => (
  <Table.ScrollContainer minWidth={860}>
    <Table verticalSpacing="sm" highlightOnHover>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Date</Table.Th>
          <Table.Th>Category</Table.Th>
          <Table.Th>Note</Table.Th>
          <Table.Th>Method</Table.Th>
          <Table.Th ta="right">Credit</Table.Th>
          <Table.Th ta="right">Debit</Table.Th>
          <Table.Th ta="right">Balance</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {rows.map((row) => (
          <TransactionRow key={row.id} row={row} />
        ))}
      </Table.Tbody>
    </Table>
  </Table.ScrollContainer>
);

export default TransactionTable;
