"use client";

import {
  Alert,
  Box,
  Checkbox,
  Group,
  Pagination,
  Skeleton,
  Stack,
  Table,
  type TableProps,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { memo, type ReactNode } from "react";
import { IoArrowDown, IoArrowUp, IoSwapVertical } from "react-icons/io5";

/**
 * The app's one table, built on Mantine Table. Describe the columns once and
 * it handles loading, errors, the empty state, scrolling on small screens,
 * pagination, row selection and sortable headers.
 *
 *   const columns: AppTableColumn<Category>[] = [
 *     { key: "name", header: "Name", render: (c) => c.name },
 *     { key: "amount", header: "Amount", align: "right", render: (c) => formatCurrency(c.amount) },
 *   ];
 *   <AppTable data={rows} columns={columns} getRowId={(r) => r.id} loading={isLoading} />
 *
 * Keep `columns` stable (define it outside the component or wrap it in
 * useMemo) so unchanged rows don't re-render.
 */

export type RowId = string | number;

export type AppTableColumn<T> = {
  /** Unique per column; also the key passed to onSortChange. */
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  /** Column width, e.g. 80 or "20%". */
  width?: number | string;
  /** Max cell width; long text should use lineClamp inside render. */
  maxWidth?: number;
  /** Keep the cell on one line. */
  nowrap?: boolean;
  /** Shows a sort toggle in the header (needs the `sort` prop). */
  sortable?: boolean;
};

export type SortDirection = "asc" | "desc";

type AppTablePagination = {
  /** 1-based. */
  page: number;
  totalPages: number;
  /** Total rows across all pages. */
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
};

type AppTableSelection = {
  selected: RowId[];
  onChange: (selected: RowId[]) => void;
};

type AppTableSort = {
  key: string | null;
  direction: SortDirection | null;
  onChange: (key: string) => void;
};

type AppTableProps<T> = {
  data: T[];
  columns: AppTableColumn<T>[];
  getRowId: (row: T) => RowId;
  /** First load: shows skeleton rows. */
  loading?: boolean;
  loadingRows?: number;
  /** Refetching with old rows on screen: dims them. */
  fetching?: boolean;
  /** Shown instead of the table. */
  error?: string | null;
  /** Shown when there are no rows. */
  emptyState?: ReactNode;
  /** Below this width the table scrolls sideways. */
  minWidth?: number;
  pagination?: AppTablePagination;
  selection?: AppTableSelection;
  sort?: AppTableSort;
  /** Accessible name for the row checkbox. */
  getRowLabel?: (row: T) => string;
  tableProps?: TableProps;
};

const cellStyle = <T,>(column: AppTableColumn<T>) =>
  column.nowrap ? { whiteSpace: "nowrap" as const } : undefined;

type RowProps<T> = {
  row: T;
  columns: AppTableColumn<T>[];
  selectable: boolean;
  selected: boolean;
  label: string;
  onToggle: (row: T) => void;
};

// Memoised: a row re-renders only when its data, columns or selection change.
const AppTableRowInner = <T,>({ row, columns, selectable, selected, label, onToggle }: RowProps<T>) => (
  <Table.Tr bg={selected ? "var(--mantine-color-primary-light)" : undefined}>
    {selectable && (
      <Table.Td w={40}>
        <Checkbox
          aria-label={`Select ${label}`}
          checked={selected}
          onChange={() => onToggle(row)}
          radius="sm"
        />
      </Table.Td>
    )}
    {columns.map((column) => (
      <Table.Td
        key={column.key}
        ta={column.align}
        maw={column.maxWidth}
        style={cellStyle(column)}
      >
        {column.render(row)}
      </Table.Td>
    ))}
  </Table.Tr>
);
const AppTableRow = memo(AppTableRowInner) as typeof AppTableRowInner;

const SortIcon = ({ direction }: { direction: SortDirection | null }) => {
  if (direction === "asc") return <IoArrowUp size={14} />;
  if (direction === "desc") return <IoArrowDown size={14} />;
  return <IoSwapVertical size={14} style={{ opacity: 0.5 }} />;
};

const AppTable = <T,>({
  data,
  columns,
  getRowId,
  loading = false,
  loadingRows = 5,
  fetching = false,
  error,
  emptyState,
  minWidth = 600,
  pagination,
  selection,
  sort,
  getRowLabel,
  tableProps,
}: AppTableProps<T>) => {
  if (error) {
    return (
      <Alert color="red" variant="light">
        {error}
      </Alert>
    );
  }

  if (loading) {
    return (
      <Stack gap="xs">
        {Array.from({ length: loadingRows }, (_, i) => (
          <Skeleton key={i} h={40} radius="md" />
        ))}
      </Stack>
    );
  }

  if (data.length === 0) {
    return (
      emptyState ?? (
        <Text c="dimmed" ta="center" py={40}>
          Nothing to show
        </Text>
      )
    );
  }

  const selectedSet = new Set(selection?.selected);
  const allSelected = Boolean(selection) && data.every((row) => selectedSet.has(getRowId(row)));
  const someSelected = !allSelected && data.some((row) => selectedSet.has(getRowId(row)));

  const toggleAll = () =>
    selection?.onChange(allSelected ? [] : data.map(getRowId));
  const toggleRow = (row: T) => {
    if (!selection) return;
    const id = getRowId(row);
    selection.onChange(
      selectedSet.has(id) ? selection.selected.filter((x) => x !== id) : [...selection.selected, id],
    );
  };

  const firstRow = pagination ? (pagination.page - 1) * pagination.pageSize + 1 : 0;
  const lastRow = pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : 0;

  return (
    <>
      <Box style={{ opacity: fetching ? 0.6 : 1, transition: "opacity 150ms" }}>
        <Table.ScrollContainer minWidth={minWidth}>
          <Table verticalSpacing="sm" highlightOnHover {...tableProps}>
            <Table.Thead>
              <Table.Tr>
                {selection && (
                  <Table.Th w={40}>
                    <Checkbox
                      aria-label="Select all rows"
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={toggleAll}
                      radius="sm"
                    />
                  </Table.Th>
                )}
                {columns.map((column) => {
                  const sortable = column.sortable && sort;
                  const direction = sort?.key === column.key ? sort.direction : null;
                  return (
                    <Table.Th
                      key={column.key}
                      ta={column.align}
                      w={column.width}
                      style={cellStyle(column)}
                      aria-sort={
                        direction === "asc" ? "ascending" : direction === "desc" ? "descending" : undefined
                      }
                    >
                      {sortable ? (
                        <UnstyledButton onClick={() => sort.onChange(column.key)} fz="sm" fw={700}>
                          <Group gap={4} wrap="nowrap" justify={column.align === "right" ? "flex-end" : undefined}>
                            {column.header}
                            <SortIcon direction={direction} />
                          </Group>
                        </UnstyledButton>
                      ) : (
                        column.header
                      )}
                    </Table.Th>
                  );
                })}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.map((row) => {
                const id = getRowId(row);
                return (
                  <AppTableRow
                    key={id}
                    row={row}
                    columns={columns}
                    selectable={Boolean(selection)}
                    selected={selectedSet.has(id)}
                    label={getRowLabel?.(row) ?? String(id)}
                    onToggle={toggleRow}
                  />
                );
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Box>

      {pagination && pagination.totalPages > 1 && (
        <Group justify="space-between" mt="md">
          <Text fz="sm" c="dimmed">
            Showing {firstRow}–{lastRow} of {pagination.total}
          </Text>
          <Pagination
            total={pagination.totalPages}
            value={pagination.page}
            onChange={pagination.onChange}
            size="sm"
            radius="md"
          />
        </Group>
      )}
    </>
  );
};

export default AppTable;
