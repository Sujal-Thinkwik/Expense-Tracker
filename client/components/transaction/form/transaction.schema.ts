import { z } from "zod";

export const transactionFormSchema = z.object({
  // NumberInput gives "" when empty; coerce turns that into 0, which min() rejects.
  amount: z.coerce
    .number<number | string>()
    .min(0.01, "Enter an amount greater than 0")
    .max(1_000_000_000, "That amount is too large"),
  categoryId: z.string().min(1, "Choose a category"),
  date: z.string().min(1, "Choose a date"),
  method: z.enum(["CASH", "BANK", "UPI", "CARD"]),
  note: z.string().trim().max(255, "Keep it under 255 characters"),
});

export type TransactionFormInput = z.input<typeof transactionFormSchema>;
export type TransactionFormValues = z.output<typeof transactionFormSchema>;
