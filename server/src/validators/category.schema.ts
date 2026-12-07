import { z } from "zod";

export const transactionTypeSchema = z.enum(["CREDIT", "DEBIT"]);

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  type: transactionTypeSchema,
  color: z.string().trim().min(1).max(20).default("blue"),
  description: z
    .string()
    .trim()
    .max(255)
    .optional()
    .nullable()
    .transform((value) => value || null),
});

export type CategoryInput = z.infer<typeof categorySchema>;
