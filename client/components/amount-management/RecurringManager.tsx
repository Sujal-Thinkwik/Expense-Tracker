"use client";

import ConfirmDeleteModal from "@/common/ConfirmDeleteModal";
import PageHeading from "@/common/PageHeading";
import { type TransactionType, TYPE_COLOR, TYPE_LABEL } from "@/components/category/category.types";
import { formatCurrency } from "@/components/dashboard/dashboardData";
import { getErrorMessage } from "@/services/getErrorMessage";
import {
  useDeleteRecurringEntryMutation,
  useGetRecurringEntriesQuery,
} from "@/services/recurring.service";
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  ColorSwatch,
  Group,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import dayjs from "dayjs";
import { use, useState } from "react";
import { browser } from "react-dom";
import {
  IoAdd,
  IoArrowDownCircleOutline,
  IoArrowUpCircleOutline,
  IoCalendarOutline,
  IoCreateOutline,
  IoTrashOutline,
  IoWalletOutline,
} from "react-icons/io5";
import { toast } from "sonner";
import RecurringFormModal from "./RecurringFormModal";
import { ordinal, type RecurringEntry } from "./recurring.types";

type Filter = "ALL" | TransactionType;

const RecurringManager = () => {
  // Render only in the browser: the data needs the signed-in user's token,
  // and RTK Query reads Date.now() while rendering, which Next.js doesn't
  // allow during prerendering. The page wraps this in <Suspense>.
  use(browser("Entries are fetched in the browser with the token from localStorage."));

  const { data: entries = [], isLoading, error } = useGetRecurringEntriesQuery();
  const [deleteEntry, { isLoading: isDeleting }] = useDeleteRecurringEntryMutation();

  const [filter, setFilter] = useState<Filter>("ALL");
  const [formOpened, form] = useDisclosure(false);
  const [editing, setEditing] = useState<RecurringEntry | null>(null);
  const [newType, setNewType] = useState<TransactionType>("CREDIT");
  const [deleting, setDeleting] = useState<RecurringEntry | null>(null);

  const visible = filter === "ALL" ? entries : entries.filter((e) => e.type === filter);

  // Monthly totals of active entries.
  const active = entries.filter((e) => e.isActive);
  const monthlyIncome = active.filter((e) => e.type === "CREDIT").reduce((s, e) => s + e.amount, 0);
  const monthlyExpense = active.filter((e) => e.type === "DEBIT").reduce((s, e) => s + e.amount, 0);

  const summary = [
    { label: "Fixed income / month", value: monthlyIncome, icon: IoArrowDownCircleOutline, color: "teal" },
    { label: "Fixed expenses / month", value: monthlyExpense, icon: IoArrowUpCircleOutline, color: "red" },
    { label: "Left after fixed costs", value: monthlyIncome - monthlyExpense, icon: IoWalletOutline, color: "primary" },
  ];

  const openAdd = (type: TransactionType) => {
    setEditing(null);
    setNewType(type);
    form.open();
  };

  const openEdit = (entry: RecurringEntry) => {
    setEditing(entry);
    form.open();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const response = await deleteEntry(deleting.id).unwrap();
      toast.success(response.message);
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the entry"));
    }
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end">
        <PageHeading
          title="Amount Management"
          description="Fixed-date income and expenses that repeat every month, like salary or rent."
          breadcrumbs={[{ label: "Amount Management" }]}
        />
        <Group gap="sm">
          <Button
            variant="light"
            color="red"
            radius="md"
            leftSection={<IoAdd size={18} />}
            onClick={() => openAdd("DEBIT")}
          >
            Add expense
          </Button>
          <Button
            color="teal"
            radius="md"
            leftSection={<IoAdd size={18} />}
            onClick={() => openAdd("CREDIT")}
          >
            Add income
          </Button>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
        {summary.map((item) => (
          <Card key={item.label} radius="lg" padding="lg">
            <Group gap="sm">
              <ThemeIcon variant="light" color={item.color} size={36} radius="md">
                <item.icon size={20} />
              </ThemeIcon>
              <Text fw={600} c="dimmed" fz="sm">
                {item.label}
              </Text>
            </Group>
            {isLoading ? (
              <Skeleton h={30} mt="md" w="60%" />
            ) : (
              <Text fz={24} fw={700} mt="md" ff="var(--font-geist-mono)">
                {formatCurrency(item.value)}
              </Text>
            )}
          </Card>
        ))}
      </SimpleGrid>

      <Card radius="lg" padding="lg">
        <Group justify="space-between" mb="md">
          <Text fw={600}>Fixed entries</Text>
          <SegmentedControl
            size="xs"
            radius="xl"
            value={filter}
            onChange={(value) => setFilter(value as Filter)}
            data={[
              { value: "ALL", label: "All" },
              { value: "CREDIT", label: "Income" },
              { value: "DEBIT", label: "Expense" },
            ]}
          />
        </Group>

        {error ? (
          <Alert color="red" variant="light">
            {getErrorMessage(error, "Could not load entries")}
          </Alert>
        ) : isLoading ? (
          <Stack gap="xs">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} h={40} radius="md" />
            ))}
          </Stack>
        ) : visible.length === 0 ? (
          <Stack align="center" gap="xs" py={40}>
            <IoCalendarOutline size={36} color="var(--mantine-color-gray-5)" />
            <Text fw={600}>No fixed entries yet</Text>
            <Text fz="sm" c="dimmed">
              Add your salary, rent or any amount that repeats on a fixed date.
            </Text>
          </Stack>
        ) : (
          <Table.ScrollContainer minWidth={760}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Title</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Category</Table.Th>
                  <Table.Th>Amount</Table.Th>
                  <Table.Th>Repeats</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th w={90} />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {visible.map((entry) => (
                  <Table.Tr key={entry.id} opacity={entry.isActive ? 1 : 0.6}>
                    <Table.Td>
                      <Text fw={600} fz="sm">
                        {entry.title}
                      </Text>
                      {entry.note && (
                        <Text fz="xs" c="dimmed" lineClamp={1}>
                          {entry.note}
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color={TYPE_COLOR[entry.type]} radius="sm" tt="none">
                        {TYPE_LABEL[entry.type]}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={6} wrap="nowrap">
                        <ColorSwatch
                          color={`var(--mantine-color-${entry.category.color}-6)`}
                          size={10}
                          withShadow={false}
                        />
                        <Text fz="sm">{entry.category.name}</Text>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Text
                        fw={700}
                        fz="sm"
                        ff="var(--font-geist-mono)"
                        c={entry.type === "CREDIT" ? "teal.7" : "red.7"}
                      >
                        {entry.type === "CREDIT" ? "+" : "−"} {formatCurrency(entry.amount)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text fz="sm">Every month on the {ordinal(entry.dayOfMonth)}</Text>
                      <Text fz="xs" c="dimmed">
                        from {dayjs(entry.startDate).format("DD MMM YYYY")}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="dot" color={entry.isActive ? "teal" : "gray"} tt="none">
                        {entry.isActive ? "Active" : "Paused"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={4} justify="flex-end" wrap="nowrap">
                        <Tooltip label="Edit" withArrow>
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            onClick={() => openEdit(entry)}
                            aria-label={`Edit ${entry.title}`}
                          >
                            <IoCreateOutline size={18} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Delete" withArrow>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => setDeleting(entry)}
                            aria-label={`Delete ${entry.title}`}
                          >
                            <IoTrashOutline size={18} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>

      <RecurringFormModal
        opened={formOpened}
        onClose={form.close}
        entry={editing}
        defaultType={newType}
      />

      <ConfirmDeleteModal
        opened={Boolean(deleting)}
        title="Delete entry"
        message={
          <>
            Delete <b>{deleting?.title}</b>? This can&apos;t be undone.
          </>
        }
        loading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
};

export default RecurringManager;
