import { z } from "zod";
import { transactionTypeSchema } from "./category.schema.js";

export const paymentMethodSchema = z.enum(["CASH", "BANK", "UPI", "CARD"]);

export const transactionSchema = z.object({
  type: transactionTypeSchema,
  amount: z
    .number({ error: "Amount must be a number" })
    .min(0.01, "Amount must be greater than 0")
    .max(1_000_000_000, "Amount is too large")
    .multipleOf(0.01, "Use at most 2 decimal places"),
  categoryId: z.uuid("Choose a category"),
  date: z.iso.date("Date must be YYYY-MM-DD"),
  method: paymentMethodSchema.default("UPI"),
  note: z
    .string()
    .trim()
    .max(255, "Keep the note under 255 characters")
    .optional()
    .nullable()
    .transform((value) => value || null),
});

export type TransactionInput = z.infer<typeof transactionSchema>;

/** Query string of GET /transactions. Bad values fall back to defaults. */
export const transactionListQuerySchema = z.object({
  type: transactionTypeSchema.optional().catch(undefined),
  search: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).default(1).catch(1),
  limit: z.coerce.number().int().min(1).max(100).default(10).catch(10),
});

export type TransactionListQuery = z.infer<typeof transactionListQuerySchema>;
