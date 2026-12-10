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

/**
 * Body of PATCH /transactions/:id: only the fields to change (at least one).
 * No defaults here, so a missing field means "keep it", not "reset it".
 */
export const transactionPatchSchema = z
  .object({
    type: transactionSchema.shape.type,
    amount: transactionSchema.shape.amount,
    categoryId: transactionSchema.shape.categoryId,
    date: transactionSchema.shape.date,
    method: paymentMethodSchema,
    // null or "" clears the note.
    note: z
      .string()
      .trim()
      .max(255, "Keep the note under 255 characters")
      .nullable()
      .transform((value) => value || null),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { error: "Send at least one field to change" });

export type TransactionPatch = z.infer<typeof transactionPatchSchema>;

/** Query string of GET /transactions. Bad values fall back to defaults. */
export const transactionListQuerySchema = z.object({
  type: transactionTypeSchema.optional().catch(undefined),
  search: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).default(1).catch(1),
  limit: z.coerce.number().int().min(1).max(100).default(10).catch(10),
});

export type TransactionListQuery = z.infer<typeof transactionListQuerySchema>;
