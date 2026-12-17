import { Stack, Text } from "@mantine/core";
import { IoReceiptOutline } from "react-icons/io5";

/** Shown when no transactions match. */
const TransactionEmptyState = ({ filtered }: { filtered: boolean }) => (
  <Stack align="center" gap="xs" py={40}>
    <IoReceiptOutline size={36} color="var(--mantine-color-gray-5)" />
    <Text fw={600}>{filtered ? "No matching transactions" : "No transactions yet"}</Text>
    <Text fz="sm" c="dimmed" ta="center">
      {filtered
        ? "Try a different search or filter."
        : "Use Credit amount or Debit amount to record your first one."}
    </Text>
  </Stack>
);

export default TransactionEmptyState;
