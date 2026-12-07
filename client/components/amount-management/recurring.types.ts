import type { Category, TransactionType } from "@/components/category/category.types";

export type RecurringEntry = {
  id: string;
  title: string;
  type: TransactionType;
  categoryId: string;
  category: Pick<Category, "id" | "name" | "color" | "type">;
  amount: number;
  dayOfMonth: number;
  /** YYYY-MM-DD */
  startDate: string;
  isActive: boolean;
  note: string | null;
};

export type RecurringEntryInput = {
  title: string;
  type: TransactionType;
  categoryId: string;
  amount: number;
  dayOfMonth: number;
  startDate: string;
  isActive: boolean;
  note?: string | null;
};

/** 1 -> "1st", 22 -> "22nd" */
export const ordinal = (day: number) => {
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? "th"
      : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[day % 10] ?? "th";
  return `${day}${suffix}`;
};
