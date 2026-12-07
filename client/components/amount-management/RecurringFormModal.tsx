"use client";

import { type TransactionType, TYPE_OPTIONS } from "@/components/category/category.types";
import { useGetCategoriesQuery } from "@/services/category.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import {
  useCreateRecurringEntryMutation,
  useUpdateRecurringEntryMutation,
} from "@/services/recurring.service";
import {
  Anchor,
  Button,
  ColorSwatch,
  Group,
  Input,
  Modal,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import Link from "next/link";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ordinal, type RecurringEntry } from "./recurring.types";

const recurringFormSchema = z.object({
  type: z.enum(["CREDIT", "DEBIT"]),
  categoryId: z.string().min(1, "Please choose a category"),
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(150),
  amount: z
    .number({ error: "Please enter an amount" })
    .positive("Amount must be greater than 0"),
  dayOfMonth: z.number({ error: "Please choose a day" }).int().min(1).max(31),
  startDate: z.string({ error: "Please choose a start date" }).min(1, "Please choose a start date"),
  isActive: z.boolean(),
  note: z.string().trim().max(255, "Keep it under 255 characters"),
});

type RecurringFormValues = z.infer<typeof recurringFormSchema>;

const emptyValues = (type: TransactionType): RecurringFormValues => ({
  type,
  categoryId: "",
  title: "",
  amount: 0,
  dayOfMonth: 1,
  startDate: dayjs().format("YYYY-MM-DD"),
  isActive: true,
  note: "",
});

const DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: ordinal(i + 1),
}));

type RecurringFormModalProps = {
  opened: boolean;
  onClose: () => void;
  /** Entry being edited; leave out to add a new one. */
  entry?: RecurringEntry | null;
  /** Type preselected for a new entry. */
  defaultType?: TransactionType;
};

const RecurringFormModal: React.FC<RecurringFormModalProps> = ({
  opened,
  onClose,
  entry,
  defaultType = "CREDIT",
}) => {
  const isEdit = Boolean(entry);
  const { data: categories = [], isLoading: categoriesLoading } = useGetCategoriesQuery();
  const [createEntry, { isLoading: isCreating }] = useCreateRecurringEntryMutation();
  const [updateEntry, { isLoading: isUpdating }] = useUpdateRecurringEntryMutation();

  const { control, handleSubmit, reset, setValue, getValues } = useForm<RecurringFormValues>({
    resolver: zodResolver(recurringFormSchema),
    defaultValues: emptyValues(defaultType),
  });

  const type = useWatch({ control, name: "type" });
  const dayOfMonth = useWatch({ control, name: "dayOfMonth" });

  // Only categories of the chosen type can be picked.
  const categoryOptions = categories
    .filter((category) => category.type === type)
    .map((category) => ({ value: category.id, label: category.name, color: category.color }));

  useEffect(() => {
    if (!opened) return;
    reset(
      entry
        ? {
            type: entry.type,
            categoryId: entry.categoryId,
            title: entry.title,
            amount: entry.amount,
            dayOfMonth: entry.dayOfMonth,
            startDate: entry.startDate,
            isActive: entry.isActive,
            note: entry.note ?? "",
          }
        : emptyValues(defaultType),
    );
  }, [opened, entry, defaultType, reset]);

  const changeType = (next: TransactionType) => {
    setValue("type", next);
    // The selected category belongs to the other type, so clear it.
    const current = categories.find((c) => c.id === getValues("categoryId"));
    if (current && current.type !== next) setValue("categoryId", "");
  };

  const onSubmit = async (values: RecurringFormValues) => {
    const body = { ...values, note: values.note || null };

    try {
      const response = entry
        ? await updateEntry({ id: entry.id, ...body }).unwrap()
        : await createEntry(body).unwrap();
      toast.success(response.message);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save the entry"));
    }
  };

  const typeLabel = type === "CREDIT" ? "income" : "expense";

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={<Text fw={700}>{isEdit ? "Edit fixed entry" : "Add fixed entry"}</Text>}
      centered
      radius="lg"
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="md">
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Input.Wrapper label="Type" withAsterisk>
                <SegmentedControl
                  fullWidth
                  mt={6}
                  data={TYPE_OPTIONS}
                  value={field.value}
                  onChange={(value) => changeType(value as TransactionType)}
                  color={field.value === "CREDIT" ? "teal" : "red"}
                />
              </Input.Wrapper>
            )}
          />

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <Controller
              name="categoryId"
              control={control}
              render={({ field, fieldState }) => (
                <Select
                  label="Category"
                  withAsterisk
                  placeholder={
                    categoryOptions.length ? `Choose an ${typeLabel} category` : "No categories yet"
                  }
                  data={categoryOptions}
                  value={field.value || null}
                  onChange={(value) => field.onChange(value ?? "")}
                  searchable
                  nothingFoundMessage="No matching category"
                  disabled={categoriesLoading}
                  error={fieldState.error?.message}
                  renderOption={({ option }) => (
                    <Group gap="sm">
                      <ColorSwatch
                        color={`var(--mantine-color-${(option as (typeof categoryOptions)[number]).color}-6)`}
                        size={10}
                        withShadow={false}
                      />
                      {option.label}
                    </Group>
                  )}
                  description={
                    !categoriesLoading && categoryOptions.length === 0 ? (
                      <>
                        No {typeLabel} categories.{" "}
                        <Anchor component={Link} href="/category" fz="xs">
                          Create one
                        </Anchor>
                      </>
                    ) : undefined
                  }
                />
              )}
            />

            <Controller
              name="title"
              control={control}
              render={({ field, fieldState }) => (
                <TextInput
                  label="Title"
                  withAsterisk
                  placeholder={type === "CREDIT" ? "e.g. Monthly salary" : "e.g. House rent"}
                  {...field}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="amount"
              control={control}
              render={({ field, fieldState }) => (
                <NumberInput
                  label="Amount"
                  withAsterisk
                  prefix="₹ "
                  thousandSeparator=","
                  decimalScale={2}
                  min={0}
                  hideControls
                  value={field.value || ""}
                  onChange={(value) => field.onChange(typeof value === "number" ? value : 0)}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="dayOfMonth"
              control={control}
              render={({ field, fieldState }) => (
                <Select
                  label="Day of month"
                  withAsterisk
                  data={DAY_OPTIONS}
                  value={String(field.value)}
                  onChange={(value) => field.onChange(Number(value))}
                  allowDeselect={false}
                  error={fieldState.error?.message}
                  description={
                    dayOfMonth > 28 ? "Shorter months use their last day" : undefined
                  }
                />
              )}
            />

            <Controller
              name="startDate"
              control={control}
              render={({ field, fieldState }) => (
                <DateInput
                  label="Starts from"
                  withAsterisk
                  valueFormat="DD MMM YYYY"
                  value={field.value || null}
                  onChange={(value) => field.onChange(value ?? "")}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Input.Wrapper label="Status">
                  <Switch
                    mt={10}
                    checked={field.value}
                    onChange={(event) => field.onChange(event.currentTarget.checked)}
                    label={field.value ? "Active" : "Paused"}
                    color="teal"
                  />
                </Input.Wrapper>
              )}
            />
          </SimpleGrid>

          <Controller
            name="note"
            control={control}
            render={({ field, fieldState }) => (
              <Textarea
                label="Note"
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
            <Button
              type="submit"
              loading={isCreating || isUpdating}
              color={type === "CREDIT" ? "teal" : "red"}
            >
              {isEdit ? "Save changes" : `Add ${typeLabel}`}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

export default RecurringFormModal;
