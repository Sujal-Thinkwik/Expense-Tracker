import { ActionIcon, Group, Skeleton, Text } from "@mantine/core";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { formatMonth, shiftMonth } from "../budget.utils";

type MonthSwitcherProps = {
  /** "YYYY-MM", or undefined while loading. */
  month?: string;
  onChange: (month: string) => void;
};

/** ‹ December 2026 › */
const MonthSwitcher = ({ month, onChange }: MonthSwitcherProps) => (
  <Group gap="xs" wrap="nowrap">
    <ActionIcon
      variant="default"
      radius="md"
      size="lg"
      aria-label="Previous month"
      disabled={!month}
      onClick={() => month && onChange(shiftMonth(month, -1))}
    >
      <IoChevronBack size={16} />
    </ActionIcon>
    {month ? (
      <Text fw={700} w={140} ta="center">
        {formatMonth(month)}
      </Text>
    ) : (
      <Skeleton h={20} w={140} radius="sm" />
    )}
    <ActionIcon
      variant="default"
      radius="md"
      size="lg"
      aria-label="Next month"
      disabled={!month}
      onClick={() => month && onChange(shiftMonth(month, 1))}
    >
      <IoChevronForward size={16} />
    </ActionIcon>
  </Group>
);

export default MonthSwitcher;
