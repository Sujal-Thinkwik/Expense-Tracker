"use client";

import { closeAppModal, openAppModal } from "@/common/AppModal";
import { getErrorMessage, getFieldErrors } from "@/services/getErrorMessage";
import {
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
} from "@/services/transaction.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, NumberInput, Select, SimpleGrid, Stack, Textarea } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { Controller, useForm } from "react-hook-form";
import { IoCalendarOutline } from "react-icons/io5";
import { toast } from "sonner";
import type { PaymentMethod, Transaction, TransactionType } from "@/types";
import { PAYMENT_METHOD_OPTIONS } from "../transaction.constants";
import { todayISO } from "../transaction.utils";
import CategorySelect from "./CategorySelect";
import {
  type TransactionFormInput,
  type TransactionFormValues,
  transactionFormSchema,
} from "./transaction.schema";

const COPY: Record<TransactionType, { title: string; submit: string; color: string; toast: string }> = {
  CREDIT: { title: "Credit amount", submit: "Add credit", color: "teal", toast: "Credit added" },
  DEBIT: { title: "Debit amount", submit: "Add debit", color: "red", toast: "Debit added" },
};

// Wording when editing instead of adding.
const EDIT_COPY: Record<TransactionType, { title: string; submit: string; toast: string }> = {
  CREDIT: { title: "Edit credit", submit: "Save changes", toast: "Credit updated" },
  DEBIT: { title: "Edit debit", submit: "Save changes", toast: "Debit updated" },
};

const FIELDS = ["amount", "categoryId", "date", "method", "note"] as const;


type TransactionFormProps = {
  type: TransactionType;
  /** Given when editing: the form starts with its values and saves over it. */
  transaction?: Transaction;
  onDone: () => void;
};

/** Form to add or edit one credit or debit. Shown in a modal via openTransactionForm(). */
const TransactionForm = ({ type, transaction, onDone }: TransactionFormProps) => {
  const [createTransaction, { isLoading: isCreating }] = useCreateTransactionMutation();
  const [updateTransaction, { isLoading: isUpdating }] = useUpdateTransactionMutation();
  const copy = transaction ? { ...COPY[type], ...EDIT_COPY[type] } : COPY[type];
  const today = todayISO();

  const {
    control,
    handleSubmit,
    setError,
    formState: { dirtyFields },
  } = useForm<
    TransactionFormInput,
    unknown,
    TransactionFormValues
  >({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: transaction
      ? {
          amount: transaction.amount,
          categoryId: transaction.category.id,
          date: transaction.date,
          method: transaction.method,
          note: transaction.note ?? "",
        }
      : { amount: "", categoryId: "", date: today, method: "UPI", note: "" },
  });

  const onSubmit = async (values: TransactionFormValues) => {
    try {
      const input = { type, ...values, note: values.note || null };
      if (transaction) {
        // PATCH sends only the fields that were changed in the form.
        const changes = Object.fromEntries(
          FIELDS.filter((field) => dirtyFields[field]).map((field) => [field, input[field]]),
        );
        if (Object.keys(changes).length === 0) {
          toast.info("Nothing to save");
          onDone();
          return;
        }
        await updateTransaction({ id: transaction.id, ...changes }).unwrap();
      } else {
        await createTransaction(input).unwrap();
      }
      toast.success(copy.toast);
      onDone();
    } catch (error) {
      // Show the server's field messages under the matching inputs.
      const details = getFieldErrors(error);
      for (const field of FIELDS) {
        if (details[field]) setError(field, { message: details[field] });
      }
      toast.error(
        getErrorMessage(error, transaction ? "Could not save the transaction" : "Could not add the transaction"),
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <Controller
          name="amount"
          control={control}
          render={({ field, fieldState }) => (
            <NumberInput
              label="Amount"
              placeholder="0.00"
              prefix="₹ "
              thousandSeparator=","
              thousandsGroupStyle="lakh"
              decimalScale={2}
              allowNegative={false}
              hideControls
              data-autofocus
              size="md"
              withAsterisk
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="categoryId"
          control={control}
          render={({ field, fieldState }) => (
            <CategorySelect
              type={type}
              value={field.value}
              withAsterisk={true}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />

        <SimpleGrid cols={{ base: 1, xs: 2 }}>
          <Controller
            name="date"
            control={control}
            render={({ field, fieldState }) => (
              <DateInput
                label="Date"
                valueFormat="DD MMM YYYY"
                maxDate={today}
                leftSection={<IoCalendarOutline size={16} />}
                withAsterisk={true}
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? "")}
                error={fieldState.error?.message}
                popoverProps={{ withinPortal: true }}
              />
            )}
          />
          <Controller
            name="method"
            control={control}
            render={({ field }) => (
              <Select
                label="Payment method"
                data={PAYMENT_METHOD_OPTIONS}
                value={field.value} 
                withAsterisk={true}
                onChange={(value) => value && field.onChange(value as PaymentMethod)}
                allowDeselect={false}
                checkIconPosition="right"
                comboboxProps={{ withinPortal: true }}
              />
            )}
          />
        </SimpleGrid>

        <Controller
          name="note"
          control={control}
          render={({ field, fieldState }) => (
            <Textarea
              label="Note"
              placeholder="Optional, e.g. November salary"
              autosize
              minRows={2}
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" color={copy.color} loading={isCreating || isUpdating}>
            {copy.submit}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** Opens the credit or debit form in the app modal; pass a transaction to edit it. */
export const openTransactionForm = (type: TransactionType, transaction?: Transaction) => {
  const id = openAppModal({
    title: transaction ? EDIT_COPY[type].title : COPY[type].title,
    children: (
      <TransactionForm type={type} transaction={transaction} onDone={() => closeAppModal(id)} />
    ),
  });
  return id;
};

export default TransactionForm;
