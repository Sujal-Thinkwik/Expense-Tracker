import { z } from "zod";
import { transactionTypeSchema } from "./category.schema.js";

export const recurringEntrySchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(150),
  type: transactionTypeSchema,
  categoryId: z.uuid("Please choose a category"),
  amount: z.coerce
    .number()
    .positive("Amount must be greater than 0")
    .max(9_999_999_999.99),
  dayOfMonth: z.coerce.number().int().min(1).max(31),
  startDate: z.iso.date("Start date must be YYYY-MM-DD"),
  isActive: z.boolean().default(true),
  note: z
    .string()
    .trim()
    .max(255)
    .optional()
    .nullable()
    .transform((value) => value || null),
});

export type RecurringEntryInput = z.infer<typeof recurringEntrySchema>;
