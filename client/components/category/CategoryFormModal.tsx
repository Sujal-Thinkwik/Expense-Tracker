"use client";

import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import {
  Button,
  CheckIcon,
  ColorSwatch,
  Group,
  Input,
  Modal,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Textarea,
  Tooltip,
} from "@mantine/core";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { CATEGORY_COLORS, type Category, TYPE_OPTIONS } from "./category.types";

const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  type: z.enum(["CREDIT", "DEBIT"]),
  color: z.string().min(1),
  description: z.string().trim().max(255, "Keep it under 255 characters"),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

const EMPTY_VALUES: CategoryFormValues = {
  name: "",
  type: "DEBIT",
  color: "blue",
  description: "",
};

type CategoryFormModalProps = {
  opened: boolean;
  onClose: () => void;
  /** Category being edited; leave out to add a new one. */
  category?: Category | null;
};

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  opened,
  onClose,
  category,
}) => {
  const isEdit = Boolean(category);
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

  const { control, handleSubmit, reset } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Load the selected category (or a blank form) each time the modal opens.
  useEffect(() => {
    if (!opened) return;
    reset(
      category
        ? {
            name: category.name,
            type: category.type,
            color: category.color,
            description: category.description ?? "",
          }
        : EMPTY_VALUES,
    );
  }, [opened, category, reset]);

  const onSubmit = async (values: CategoryFormValues) => {
    const body = { ...values, description: values.description || null };

    try {
      const response = category
        ? await updateCategory({ id: category.id, ...body }).unwrap()
        : await createCategory(body).unwrap();
      toast.success(response.message);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save the category"));
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={<Text fw={700}>{isEdit ? "Edit category" : "Add category"}</Text>}
      centered
      radius="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="md">
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Input.Wrapper
                label="Type"
                description={
                  isEdit && category?.usageCount
                    ? "Can't be changed while entries use this category"
                    : undefined
                }
              >
                <SegmentedControl
                  fullWidth
                  mt={6}
                  data={TYPE_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={Boolean(isEdit && category?.usageCount)}
                  color={field.value === "CREDIT" ? "teal" : "red"}
                />
              </Input.Wrapper>
            )}
          />

          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput
                label="Name"
                placeholder="e.g. Salary, Rent, Groceries"
                data-autofocus
                {...field}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <Input.Wrapper label="Colour">
                <Group gap={8} mt={6}>
                  {CATEGORY_COLORS.map((color) => (
                    <Tooltip key={color} label={color} withArrow>
                      <ColorSwatch
                        component="button"
                        type="button"
                        color={`var(--mantine-color-${color}-6)`}
                        size={26}
                        onClick={() => field.onChange(color)}
                        aria-label={color}
                        aria-pressed={field.value === color}
                        style={{ cursor: "pointer", color: "white" }}
                      >
                        {field.value === color && <CheckIcon size={11} />}
                      </ColorSwatch>
                    </Tooltip>
                  ))}
                </Group>
              </Input.Wrapper>
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field, fieldState }) => (
              <Textarea
                label="Description"
                placeholder="Optional"
                autosize
                minRows={2}
                {...field}
                error={fieldState.error?.message}
              />
            )}
          />

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isCreating || isUpdating}>
              {isEdit ? "Save changes" : "Add category"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

export default CategoryFormModal;
