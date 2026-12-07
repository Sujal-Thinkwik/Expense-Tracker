"use client";

import {
  Badge,
  Button,
  Card,
  Checkbox,
  Group,
  Table,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IoChevronForward, IoSwapVertical } from "react-icons/io5";
import {
  type Classify,
  type PayMethod,
  formatCurrency,
  recentExpenses,
} from "./dashboardData";

const payColor: Record<PayMethod, string> = {
  Cash: "teal",
  Credit: "red",
  Bank: "yellow",
  UPI: "violet",
};

const classifyColor: Record<Classify, string> = {
  Minimum: "yellow",
  Standard: "green",
  Waste: "red",
  Essential: "primary",
};

type SortDirection = "none" | "asc" | "desc";

const RecentExpenses = () => {
  const [selected, setSelected] = useState<number[]>([]);
  const [sort, setSort] = useState<SortDirection>("none");

  const rows = useMemo(() => {
    if (sort === "none") return recentExpenses;
    return [...recentExpenses].sort((a, b) =>
      sort === "asc" ? a.price - b.price : b.price - a.price,
    );
  }, [sort]);

  const allSelected = selected.length === recentExpenses.length;
  const someSelected = selected.length > 0 && !allSelected;

  const toggleAll = () =>
    setSelected(allSelected ? [] : recentExpenses.map((e) => e.id));

  const toggleRow = (id: number) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );

  const cycleSort = () =>
    setSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Card radius="lg" padding="lg">
      <Group justify="space-between" mb="md">
        <Title order={3} fw={600}>
          Recent expenses
        </Title>
        <Button
          component={Link}
          href="/transaction-history"
          variant="light"
          color="gray"
          radius="xl"
          size="xs"
          rightSection={<IoChevronForward />}
        >
          See all
        </Button>
      </Group>

      <Table.ScrollContainer minWidth={760}>
        <Table verticalSpacing="sm" highlightOnHover>
          <Table.Thead>
            <Table.Tr c="dimmed">
              <Table.Th w={40}>
                <Checkbox
                  aria-label="Select all rows"
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={toggleAll}
                  radius="sm"
                />
              </Table.Th>
              <Table.Th fw={500}>Name</Table.Th>
              <Table.Th fw={500}>
                <UnstyledButton onClick={cycleSort} c="dimmed" fz="sm" fw={500}>
                  <Group gap={4}>
                    Price
                    <IoSwapVertical
                      size={14}
                      style={{ opacity: sort === "none" ? 0.5 : 1 }}
                    />
                  </Group>
                </UnstyledButton>
              </Table.Th>
              <Table.Th fw={500}>Pay</Table.Th>
              <Table.Th fw={500}>Classify</Table.Th>
              <Table.Th fw={500}>Time</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((expense) => (
              <Table.Tr
                key={expense.id}
                bg={
                  selected.includes(expense.id)
                    ? "var(--mantine-color-primary-light)"
                    : undefined
                }
              >
                <Table.Td>
                  <Checkbox
                    aria-label={`Select ${expense.name}`}
                    checked={selected.includes(expense.id)}
                    onChange={() => toggleRow(expense.id)}
                    radius="sm"
                  />
                </Table.Td>
                <Table.Td fw={600}>{expense.name}</Table.Td>
                <Table.Td fw={600} ff="var(--font-geist-mono)">
                  {formatCurrency(expense.price)}
                </Table.Td>
                <Table.Td>
                  <Badge
                    variant="outline"
                    color={payColor[expense.pay]}
                    radius="xl"
                    tt="none"
                  >
                    {expense.pay}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Badge
                    variant="light"
                    color={classifyColor[expense.classify]}
                    radius="sm"
                    tt="none"
                  >
                    {expense.classify}
                  </Badge>
                </Table.Td>
                <Table.Td fw={600}>{expense.time}</Table.Td>
                <Table.Td>
                  <Button
                    variant="subtle"
                    color="gray"
                    size="compact-xs"
                    rightSection={<IoChevronForward />}
                  >
                    Details
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      {selected.length > 0 && (
        <Text fz="sm" c="dimmed" mt="sm">
          {selected.length} selected
        </Text>
      )}
    </Card>
  );
};

export default RecentExpenses;
