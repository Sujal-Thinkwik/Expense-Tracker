"use client";

import { closeAppModal, openAppModal } from "@/common/AppModal";
import { Button, Divider, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import { IoCreateOutline } from "react-icons/io5";
import type { Category } from "@/types";
import { TYPE_LABEL } from "../category.constants";
import { openCategoryForm } from "../form/CategoryForm";
import CategoryColorDot from "../shared/CategoryColorDot";
import CategoryTypeBadge from "../shared/CategoryTypeBadge";

// Created once and reused; building a formatter per call is slow.
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});
const formatDate = (value: string) => dateFormatter.format(new Date(value));

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <Stack gap={4}>
    <Text fz="xs" fw={600} c="dimmed" tt="uppercase">
      {label}
    </Text>
    {children}
  </Stack>
);

type CategoryDetailsProps = {
  category: Category;
  onClose: () => void;
  onEdit: () => void;
};

/** Read-only view of one category. Shown via openCategoryDetails(). */
const CategoryDetails: React.FC<CategoryDetailsProps> = ({
  category,
  onClose,
  onEdit,
}) => (
  <Stack gap="md">
    <Group gap="sm" wrap="nowrap">
      <CategoryColorDot color={category.color} size={18} />
      <Text fw={700} fz="lg">
        {category.name}
      </Text>
      <CategoryTypeBadge type={category.type} ml="auto" />
    </Group>

    <Field label="Description">
      <Text
        fz="sm"
        c={category.description ? undefined : "dimmed"}
        style={{ wordBreak: "break-word" }}
      >
        {category.description || "No description"}
      </Text>
    </Field>

    <SimpleGrid cols={2}>
      <Field label="Colour">
        <Text fz="sm" tt="capitalize">
          {category.color}
        </Text>
      </Field>
      <Field label="Type">
        <Text fz="sm">{TYPE_LABEL[category.type]}</Text>
      </Field>
      <Field label="Created">
        <Text fz="sm">{formatDate(category.createdAt)}</Text>
      </Field>
      <Field label="Last updated">
        <Text fz="sm">{formatDate(category.updatedAt)}</Text>
      </Field>
    </SimpleGrid>

    <Divider />

    <Group justify="flex-end">
      <Button variant="default" onClick={onClose}>
        Close
      </Button>
      <Button leftSection={<IoCreateOutline size={16} />} onClick={onEdit}>
        Edit details
      </Button>
    </Group>
  </Stack>
);

/** Opens the category's details in the app modal. */
export const openCategoryDetails = (category: Category) => {
  const id = openAppModal({
    title: "Category details",
    children: (
      <CategoryDetails
        category={category}
        onClose={() => closeAppModal(id)}
        onEdit={() => {
          closeAppModal(id);
          openCategoryForm(category);
        }}
      />
    ),
  });
  return id;
};

export default CategoryDetails;
