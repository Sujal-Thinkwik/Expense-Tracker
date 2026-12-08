"use client";

import PageHeading from "@/common/PageHeading";
import { Button, Card, Group, Pagination, Stack, Text } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useCallback, useMemo, useState } from "react";
import { IoArrowDownOutline, IoArrowUpOutline } from "react-icons/io5";
import { openTransactionForm } from "./form/TransactionForm";
import TransactionEmptyState from "./list/TransactionEmptyState";
import TransactionTable from "./list/TransactionTable";
import TransactionToolbar from "./list/TransactionToolbar";
import TransactionSummary from "./summary/TransactionSummary";
import { SAMPLE_TRANSACTIONS } from "./sampleTransactions";
import type { TransactionFilter, TransactionInput } from "./transaction.types";
import { summarise, toLedger } from "./transaction.utils";

const PAGE_SIZE = 8;

let nextId = 0;

/** Transaction History page: credit/debit buttons, totals and the ledger table. */
const TransactionHistory = () => {
  // For the design, transactions live in memory, seeded with sample data.
  // Replace with the transactions API query once it exists.
  const [transactions, setTransactions] = useState(SAMPLE_TRANSACTIONS);
  const ledger = useMemo(() => toLedger(transactions), [transactions]);
  const totals = useMemo(() => summarise(transactions), [transactions]);

  const addTransaction = useCallback((input: TransactionInput) => {
    setTransactions((prev) => [...prev, { ...input, id: `new-${++nextId}` }]);
  }, []);

  const [filter, setFilter] = useState<TransactionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebouncedValue(search, 200);
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    return ledger.filter(
      (row) =>
        (filter === "ALL" || row.type === filter) &&
        (!term ||
          row.category.name.toLowerCase().includes(term) ||
          row.note?.toLowerCase().includes(term)),
    );
  }, [ledger, filter, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Back to page 1 whenever the filter or search changes.
  const changeFilter = useCallback((value: TransactionFilter) => {
    setFilter(value);
    setPage(1);
  }, []);
  const changeSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <PageHeading
          title="Transaction History"
          description="Record money in and out, and see your running balance."
          breadcrumbs={[{ label: "Transaction History" }]}
        />
        <Group gap="sm">
          <Button
            color="teal"
            radius="md"
            leftSection={<IoArrowDownOutline size={18} />}
            onClick={() => openTransactionForm("CREDIT", addTransaction)}
          >
            Credit amount
          </Button>
          <Button
            color="red"
            radius="md"
            leftSection={<IoArrowUpOutline size={18} />}
            onClick={() => openTransactionForm("DEBIT", addTransaction)}
          >
            Debit amount
          </Button>
        </Group>
      </Group>

      <TransactionSummary {...totals} />

      <Card radius="lg" padding="lg">
        <TransactionToolbar
          count={visible.length}
          search={search}
          onSearchChange={changeSearch}
          filter={filter}
          onFilterChange={changeFilter}
        />

        {visible.length === 0 ? (
          <TransactionEmptyState filtered={ledger.length > 0} />
        ) : (
          <>
            <TransactionTable rows={pageRows} />
            {totalPages > 1 && (
              <Group justify="space-between" mt="md">
                <Text fz="sm" c="dimmed">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, visible.length)} of {visible.length}
                </Text>
                <Pagination
                  total={totalPages}
                  value={currentPage}
                  onChange={setPage}
                  size="sm"
                  radius="md"
                />
              </Group>
            )}
          </>
        )}
      </Card>
    </Stack>
  );
};

export default TransactionHistory;
