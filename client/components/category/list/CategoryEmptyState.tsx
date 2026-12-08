import { Button, Stack, Text } from "@mantine/core";
import { IoPricetagsOutline } from "react-icons/io5";

/** Shown when there are no categories to list. */
const CategoryEmptyState = ({ onAdd }: { onAdd: () => void }) => (
  <Stack align="center" gap="xs" py={40}>
    <IoPricetagsOutline size={36} color="var(--mantine-color-gray-5)" />
    <Text fw={600}>No categories yet</Text>
    <Text fz="sm" c="dimmed">
      Add one to start organising your income and expenses.
    </Text>
    <Button variant="light" mt="xs" onClick={onAdd}>
      Add category
    </Button>
  </Stack>
);

export default CategoryEmptyState;
