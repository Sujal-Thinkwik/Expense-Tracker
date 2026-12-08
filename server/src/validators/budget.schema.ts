import { z } from "zod";

const amountSchema = z
  .number({ error: "Amount must be a number" })
  .min(1, "Budget must be at least ₹1")
  .max(1_000_000_000, "Amount is too large")
  .multipleOf(0.01, "Use at most 2 decimal places");

export const createBudgetSchema = z.object({
  categoryId: z.uuid("Choose a category"),
  amount: amountSchema,
});

export const updateBudgetSchema = z.object({
  amount: amountSchema,
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;

/** ?month=YYYY-MM; anything else means "this month". */
export const budgetMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
  .optional()
  .catch(undefined);
