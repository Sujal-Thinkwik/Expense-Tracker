"use client";

import AppTable from "@/common/AppTable";
import PageHeading from "@/common/PageHeading";
import { getErrorMessage } from "@/services/getErrorMessage";
import {
  useGetTransactionSummaryQuery,
  useGetTransactionsQuery,
} from "@/services/transaction.service";
import { Alert, Button, Card, Group, Stack } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useCallback, useState } from "react";
import { IoArrowDownOutline, IoArrowUpOutline } from "react-icons/io5";
import { openTransactionForm } from "./form/TransactionForm";
import TransactionEmptyState from "./list/TransactionEmptyState";
import { transactionColumns } from "./list/transactionColumns";
import TransactionToolbar from "./list/TransactionToolbar";
import TransactionSummary from "./summary/TransactionSummary";
import type { TransactionFilter } from "./transaction.types";

const PAGE_SIZE = 10;

/** Transaction History page: credit/debit buttons, totals and the ledger table. */
const TransactionHistory = () => {
  const [filter, setFilter] = useState<TransactionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebouncedValue(search.trim(), 300);
  const [page, setPage] = useState(1);

  // Cards: GET /transactions/summary
  const summary = useGetTransactionSummaryQuery();

  // Table: GET /transactions (filter, search and paging on the server)
  const list = useGetTransactionsQuery({
    type: filter === "ALL" ? undefined : filter,
    search: debouncedSearch || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const rows = list.data?.items ?? [];
  const pagination = list.data?.pagination;
  const total = pagination?.total ?? 0;
  const filtered = filter !== "ALL" || Boolean(debouncedSearch);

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
            onClick={() => openTransactionForm("CREDIT")}
          >
            Credit amount
          </Button>
          <Button
            color="red"
            radius="md"
            leftSection={<IoArrowUpOutline size={18} />}
            onClick={() => openTransactionForm("DEBIT")}
          >
            Debit amount
          </Button>
        </Group>
      </Group>

      {summary.error ? (
        <Alert color="red" variant="light">
          {getErrorMessage(summary.error, "Could not load the totals")}
        </Alert>
      ) : (
        <TransactionSummary
          credit={summary.data?.credit ?? 0}
          debit={summary.data?.debit ?? 0}
          balance={summary.data?.balance ?? 0}
          loading={summary.isLoading}
        />
      )}

      <Card radius="lg" padding="lg">
        <TransactionToolbar
          count={total}
          search={search}
          onSearchChange={changeSearch}
          filter={filter}
          onFilterChange={changeFilter}
        />
        <AppTable
          data={rows}
          columns={transactionColumns}
          getRowId={(row) => row.id}
          loading={list.isLoading}
          fetching={list.isFetching}
          error={list.error ? getErrorMessage(list.error, "Could not load transactions") : null}
          emptyState={<TransactionEmptyState filtered={filtered} />}
          minWidth={860}
          pagination={
            pagination && {
              page: pagination.page,
              totalPages: pagination.totalPages,
              total,
              pageSize: pagination.limit,
              onChange: setPage,
            }
          }
        />
      </Card>
    </Stack>
  );
};

export default TransactionHistory;
