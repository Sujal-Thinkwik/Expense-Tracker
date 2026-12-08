"use client";

import { closeAppModal, openAppModal } from "@/common/AppModal";
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, Stack, Textarea, TextInput } from "@mantine/core";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { Category } from "../category.types";
import {
  type CategoryFormValues,
  categoryFormSchema,
  toCategoryInput,
  toFormValues,
} from "./category.schema";
import CategoryColorPicker from "./CategoryColorPicker";
import CategoryTypeField from "./CategoryTypeField";

type CategoryFormProps = {
  /** Category being edited; leave out to add a new one. */
  category?: Category | null;
  /** Called after a successful save, or on Cancel (closes the modal). */
  onDone: () => void;
};

/** Add / edit category form. Shown inside a modal via openCategoryForm(). */
const CategoryForm = ({ category, onDone }: CategoryFormProps) => {
  const isEdit = Boolean(category);
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

  const { control, handleSubmit } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    // The modal mounts a fresh form each time it opens, so defaults are enough.
    defaultValues: toFormValues(category),
  });

  const onSubmit = async (values: CategoryFormValues) => {
    const body = toCategoryInput(values);
    try {
      const response = category
        ? await updateCategory({ id: category.id, ...body }).unwrap()
        : await createCategory(body).unwrap();
      toast.success(response.message);
      onDone();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save the category"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <Controller
          name="type"
          control={control}
          render={({ field }) => <CategoryTypeField value={field.value} onChange={field.onChange} />}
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
            <CategoryColorPicker value={field.value} onChange={field.onChange} />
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
              minRows={3}
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" loading={isCreating || isUpdating}>
            {isEdit ? "Save changes" : "Add category"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** Opens the add (no category) or edit form in the app modal. */
export const openCategoryForm = (category?: Category | null) => {
  const id = openAppModal({
    title: category ? "Edit category" : "Add category",
    children: <CategoryForm category={category} onDone={() => closeAppModal(id)} />,
  });
  return id;
};

export default CategoryForm;
