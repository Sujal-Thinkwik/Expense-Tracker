"use client";

import { closeAppModal, openAppModal } from "@/common/AppModal";
import CategoryColorDot from "@/components/category/shared/CategoryColorDot";
import { useCreateBudgetMutation, useUpdateBudgetMutation } from "@/services/budget.service";
import { useGetCategoriesQuery } from "@/services/category.service";
import { getErrorMessage, getFieldErrors } from "@/services/getErrorMessage";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, NumberInput, Select, Stack, Text } from "@mantine/core";
import { useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { Budget } from "../budget.types";

const budgetFormSchema = z.object({
  categoryId: z.string().min(1, "Choose a category"),
  // NumberInput gives "" when empty; coerce turns that into 0, which min() rejects.
  amount: z.coerce
    .number<number | string>()
    .min(1, "Budget must be at least ₹1")
    .max(1_000_000_000, "That amount is too large"),
});

type BudgetFormInput = z.input<typeof budgetFormSchema>;
type BudgetFormValues = z.output<typeof budgetFormSchema>;

type BudgetFormProps = {
  /** Budget being edited; leave out to add one. */
  budget?: Budget | null;
  /** Categories that already have a budget (hidden from the list when adding). */
  usedCategoryIds: string[];
  onDone: () => void;
};

/** Add a budget for a debit category, or change an existing budget's amount. */
const BudgetForm = ({ budget, usedCategoryIds, onDone }: BudgetFormProps) => {
  const isEdit = Boolean(budget);
  const { data: categories = [], isLoading: loadingCategories } = useGetCategoriesQuery();
  const [createBudget, { isLoading: isCreating }] = useCreateBudgetMutation();
  const [updateBudget, { isLoading: isUpdating }] = useUpdateBudgetMutation();

  // Budgets are for spending, so only debit categories without a budget yet.
  const options = useMemo(
    () =>
      categories.filter(
        (c) => c.type === "DEBIT" && (c.id === budget?.category.id || !usedCategoryIds.includes(c.id)),
      ),
    [categories, usedCategoryIds, budget],
  );
  const colorById = useMemo(() => Object.fromEntries(options.map((c) => [c.id, c.color])), [options]);

  const { control, handleSubmit, setError } = useForm<BudgetFormInput, unknown, BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: { categoryId: budget?.category.id ?? "", amount: budget?.amount ?? "" },
  });
  // The chosen category, for the colour dot in the select.
  const categoryId = useWatch({ control, name: "categoryId" });

  const onSubmit = async (values: BudgetFormValues) => {
    try {
      const response = budget
        ? await updateBudget({ id: budget.id, amount: values.amount }).unwrap()
        : await createBudget(values).unwrap();
      toast.success(response.message);
      onDone();
    } catch (error) {
      const details = getFieldErrors(error);
      if (details.categoryId) setError("categoryId", { message: details.categoryId });
      if (details.amount) setError("amount", { message: details.amount });
      toast.error(getErrorMessage(error, "Could not save the budget"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <Controller
          name="categoryId"
          control={control}
          render={({ field, fieldState }) => (
            <Select
              label="Category"
              description={isEdit ? "To use another category, add a new budget." : "Debit categories only"}
              placeholder={loadingCategories ? "Loading…" : "Choose a category"}
              data={options.map((c) => ({ value: c.id, label: c.name }))}
              value={field.value || null}
              onChange={(id) => field.onChange(id ?? "")}
              disabled={isEdit}
              searchable
              nothingFoundMessage="No debit categories left — add one on the Category page"
              leftSection={
                categoryId ? <CategoryColorDot color={colorById[categoryId] ?? "gray"} /> : undefined
              }
              renderOption={({ option }) => (
                <Group gap="sm" wrap="nowrap">
                  <CategoryColorDot color={colorById[option.value] ?? "gray"} />
                  <Text fz="sm">{option.label}</Text>
                </Group>
              )}
              error={fieldState.error?.message}
              comboboxProps={{ withinPortal: true }}
            />
          )}
        />

        <Controller
          name="amount"
          control={control}
          render={({ field, fieldState }) => (
            <NumberInput
              label="Monthly budget"
              description="Applies every month until you change it"
              placeholder="0.00"
              prefix="₹ "
              thousandSeparator=","
              thousandsGroupStyle="lakh"
              decimalScale={2}
              allowNegative={false}
              hideControls
              data-autofocus
              size="md"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" loading={isCreating || isUpdating}>
            {isEdit ? "Save changes" : "Add budget"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** Opens the add (no budget) or edit form in the app modal. */
export const openBudgetForm = (usedCategoryIds: string[], budget?: Budget | null) => {
  const id = openAppModal({
    title: budget ? `Edit ${budget.category.name} budget` : "Add budget",
    children: (
      <BudgetForm budget={budget} usedCategoryIds={usedCategoryIds} onDone={() => closeAppModal(id)} />
    ),
  });
  return id;
};

export default BudgetForm;
