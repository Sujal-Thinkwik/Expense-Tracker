import { Card, Group, Skeleton, Stack } from "@mantine/core";

/** Placeholder shaped like a heading + table page, shown while it loads. */
const PageSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <Stack gap="lg">
    <Group justify="space-between" align="flex-end">
      <Stack gap={8}>
        <Skeleton h={12} w={160} />
        <Skeleton h={28} w={220} />
        <Skeleton h={14} w={320} />
      </Stack>
      <Skeleton h={36} w={140} radius="md" />
    </Group>
    <Card radius="lg" padding="lg">
      <Stack gap="xs">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} h={40} radius="md" />
        ))}
      </Stack>
    </Card>
  </Stack>
);

export default PageSkeleton;
