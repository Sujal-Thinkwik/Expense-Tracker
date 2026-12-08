"use client";

import { closeAppModal, openAppModal } from "@/common/AppModal";
import { getErrorMessage } from "@/services/getErrorMessage";
import { useCreateTransactionMutation } from "@/services/transaction.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, NumberInput, Select, SimpleGrid, Stack, Textarea } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { Controller, useForm } from "react-hook-form";
import { IoCalendarOutline } from "react-icons/io5";
import { toast } from "sonner";
import {
  PAYMENT_METHOD_OPTIONS,
  type PaymentMethod,
  type TransactionType,
} from "../transaction.types";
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

const FIELDS = ["amount", "categoryId", "date", "method", "note"] as const;

/** The server's per-field messages, from a VALIDATION_ERROR response. */
const fieldErrors = (error: unknown) =>
  ((error as { data?: { details?: Record<string, string> } })?.data?.details ?? {});

type TransactionFormProps = {
  type: TransactionType;
  onDone: () => void;
};

/** Form for one credit or debit. Shown in a modal via openTransactionForm(). */
const TransactionForm = ({ type, onDone }: TransactionFormProps) => {
  const [createTransaction, { isLoading }] = useCreateTransactionMutation();
  const copy = COPY[type];
  const today = todayISO();

  const { control, handleSubmit, setError } = useForm<
    TransactionFormInput,
    unknown,
    TransactionFormValues
  >({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: { amount: "", categoryId: "", date: today, method: "UPI", note: "" },
  });

  const onSubmit = async (values: TransactionFormValues) => {
    try {
      await createTransaction({ type, ...values, note: values.note || null }).unwrap();
      toast.success(copy.toast);
      onDone();
    } catch (error) {
      // Show the server's field messages under the matching inputs.
      const details = fieldErrors(error);
      for (const field of FIELDS) {
        if (details[field]) setError(field, { message: details[field] });
      }
      toast.error(getErrorMessage(error, "Could not add the transaction"));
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
                onChange={(value) => value && field.onChange(value as PaymentMethod)}
                allowDeselect={false}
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
          <Button type="submit" color={copy.color} loading={isLoading}>
            {copy.submit}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** Opens the credit or debit form in the app modal. */
export const openTransactionForm = (type: TransactionType) => {
  const id = openAppModal({
    title: COPY[type].title,
    children: <TransactionForm type={type} onDone={() => closeAppModal(id)} />,
  });
  return id;
};

export default TransactionForm;
