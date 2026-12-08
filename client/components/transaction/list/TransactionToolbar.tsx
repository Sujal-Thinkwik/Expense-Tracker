import { Group, SegmentedControl, Text, TextInput } from "@mantine/core";
import { memo } from "react";
import { IoSearchOutline } from "react-icons/io5";
import type { TransactionFilter } from "../transaction.types";

const FILTER_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "CREDIT", label: "Credit" },
  { value: "DEBIT", label: "Debit" },
];
const FILTER_STYLES = { control: { minWidth: 90 } };

type TransactionToolbarProps = {
  count: number;
  search: string;
  onSearchChange: (value: string) => void;
  filter: TransactionFilter;
  onFilterChange: (value: TransactionFilter) => void;
};

/** Count, search box and All / Credit / Debit filter above the table. */
const TransactionToolbar = ({
  count,
  search,
  onSearchChange,
  filter,
  onFilterChange,
}: TransactionToolbarProps) => (
  <Group justify="space-between" mb="md" gap="sm">
    <Text fw={600}>
      {count} {count === 1 ? "transaction" : "transactions"}
    </Text>
    <Group gap="sm" wrap="wrap">
      <TextInput
        placeholder="Search category or note"
        leftSection={<IoSearchOutline size={16} />}
        value={search}
        onChange={(e) => onSearchChange(e.currentTarget.value)}
        size="xs"
        radius="md"
        w={{ base: "100%", xs: 220 }}
      />
      <SegmentedControl
        size="xs"
        radius="md"
        value={filter}
        onChange={(value) => onFilterChange(value as TransactionFilter)}
        data={FILTER_OPTIONS}
        styles={FILTER_STYLES}
      />
    </Group>
  </Group>
);

export default memo(TransactionToolbar);
