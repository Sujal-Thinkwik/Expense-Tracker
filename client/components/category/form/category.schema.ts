import { z } from "zod";
import type { Category } from "../category.types";

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  type: z.enum(["CREDIT", "DEBIT"]),
  color: z.string().min(1),
  description: z.string().trim().max(255, "Keep it under 255 characters"),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

const EMPTY_VALUES: CategoryFormValues = {
  name: "",
  type: "DEBIT",
  color: "blue",
  description: "",
};

/** Form values for editing a category, or a blank form for a new one. */
export const toFormValues = (category?: Category | null): CategoryFormValues =>
  category
    ? {
        name: category.name,
        type: category.type,
        color: category.color,
        description: category.description ?? "",
      }
    : EMPTY_VALUES;

/** Form values -> API body (an empty description is stored as null). */
export const toCategoryInput = (values: CategoryFormValues) => ({
  ...values,
  description: values.description || null,
});
