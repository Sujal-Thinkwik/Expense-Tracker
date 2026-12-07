export type TransactionType = "CREDIT" | "DEBIT";

export const TYPE_LABEL: Record<TransactionType, string> = {
  CREDIT: "Income",
  DEBIT: "Expense",
};

export const TYPE_COLOR: Record<TransactionType, string> = {
  CREDIT: "teal",
  DEBIT: "red",
};

export const TYPE_OPTIONS = [
  { value: "CREDIT", label: "Income (credit)" },
  { value: "DEBIT", label: "Expense (debit)" },
];

/** Mantine colour names a category can use. */
export const CATEGORY_COLORS = [
  "blue",
  "teal",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "grape",
  "violet",
  "indigo",
  "cyan",
  "gray",
];

export type Category = {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  description: string | null;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CategoryInput = {
  name: string;
  type: TransactionType;
  color: string;
  description?: string | null;
};
