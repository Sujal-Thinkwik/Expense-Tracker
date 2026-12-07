"use client";

import ConfirmDeleteModal from "@/common/ConfirmDeleteModal";
import PageHeading from "@/common/PageHeading";
import {
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
} from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  ColorSwatch,
  Group,
  SegmentedControl,
  Skeleton,
  Stack,
  Table,
  Text,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { use, useState } from "react";
import { browser } from "react-dom";
import { IoAdd, IoCreateOutline, IoPricetagsOutline, IoTrashOutline } from "react-icons/io5";
import { toast } from "sonner";
import CategoryFormModal from "./CategoryFormModal";
import { type Category, TYPE_COLOR, TYPE_LABEL } from "./category.types";

type Filter = "ALL" | "CREDIT" | "DEBIT";

const CategoryManager = () => {
  // Render only in the browser: the data needs the signed-in user's token,
  // and RTK Query reads Date.now() while rendering, which Next.js doesn't
  // allow during prerendering. The page wraps this in <Suspense>.
  use(browser("Categories are fetched in the browser with the token from localStorage."));

  const { data: categories = [], isLoading, error } = useGetCategoriesQuery();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();

  const [filter, setFilter] = useState<Filter>("ALL");
  const [formOpened, form] = useDisclosure(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const visible =
    filter === "ALL" ? categories : categories.filter((c) => c.type === filter);

  const openAdd = () => {
    setEditing(null);
    form.open();
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    form.open();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const response = await deleteCategory(deleting.id).unwrap();
      toast.success(response.message);
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the category"));
    }
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end">
        <PageHeading
          title="Category"
          description="Group your income and expenses, e.g. Salary, Rent or Groceries."
          breadcrumbs={[{ label: "Category" }]}
        />
        <Button leftSection={<IoAdd size={18} />} radius="md" onClick={openAdd}>
          Add category
        </Button>
      </Group>

      <Card radius="lg" padding="lg">
        <Group justify="space-between" mb="md">
          <Text fw={600}>
            {visible.length} {visible.length === 1 ? "category" : "categories"}
          </Text>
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
            {getErrorMessage(error, "Could not load categories")}
          </Alert>
        ) : isLoading ? (
          <Stack gap="xs">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} h={40} radius="md" />
            ))}
          </Stack>
        ) : visible.length === 0 ? (
          <Stack align="center" gap="xs" py={40}>
            <IoPricetagsOutline size={36} color="var(--mantine-color-gray-5)" />
            <Text fw={600}>No categories yet</Text>
            <Text fz="sm" c="dimmed">
              Add one to start organising your income and expenses.
            </Text>
            <Button variant="light" mt="xs" onClick={openAdd}>
              Add category
            </Button>
          </Stack>
        ) : (
          <Table.ScrollContainer minWidth={600}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Description</Table.Th>
                  <Table.Th>Used by</Table.Th>
                  <Table.Th w={90} />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {visible.map((category) => (
                  <Table.Tr key={category.id}>
                    <Table.Td>
                      <Group gap="sm" wrap="nowrap">
                        <ColorSwatch
                          color={`var(--mantine-color-${category.color}-6)`}
                          size={12}
                          withShadow={false}
                        />
                        <Text fw={600} fz="sm">
                          {category.name}
                        </Text>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        color={TYPE_COLOR[category.type]}
                        radius="sm"
                        tt="none"
                      >
                        {TYPE_LABEL[category.type]}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text fz="sm" c={category.description ? undefined : "dimmed"} lineClamp={1}>
                        {category.description || "—"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text fz="sm" c="dimmed">
                        {category.usageCount} {category.usageCount === 1 ? "entry" : "entries"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={4} justify="flex-end" wrap="nowrap">
                        <Tooltip label="Edit" withArrow>
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            onClick={() => openEdit(category)}
                            aria-label={`Edit ${category.name}`}
                          >
                            <IoCreateOutline size={18} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip
                          label={
                            category.usageCount > 0
                              ? "In use — remove its entries first"
                              : "Delete"
                          }
                          withArrow
                        >
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => setDeleting(category)}
                            disabled={category.usageCount > 0}
                            aria-label={`Delete ${category.name}`}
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

      <CategoryFormModal opened={formOpened} onClose={form.close} category={editing} />

      <ConfirmDeleteModal
        opened={Boolean(deleting)}
        title="Delete category"
        message={
          <>
            Delete <b>{deleting?.name}</b>? This can&apos;t be undone.
          </>
        }
        loading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
};

export default CategoryManager;
