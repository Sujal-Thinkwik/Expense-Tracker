import { Skeleton, Stack } from "@mantine/core";

/** Placeholder rows while categories load. */
const CategoryTableSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <Stack gap="xs">
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} h={40} radius="md" />
    ))}
  </Stack>
);

export default CategoryTableSkeleton;
