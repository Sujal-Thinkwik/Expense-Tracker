export type TransactionType = "CREDIT" | "DEBIT";

/** Table filter: every category, or one type. */
export type CategoryFilter = "ALL" | TransactionType;

export const TYPE_LABEL: Record<TransactionType, string> = {
  CREDIT: "Income",
  DEBIT: "Expense",
};

export const TYPE_COLOR: Record<TransactionType, string> = {
  CREDIT: "teal",
  DEBIT: "red",
};

export const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: "CREDIT", label: "Income" },
  { value: "DEBIT", label: "Expense" },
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
  createdAt: string;
  updatedAt: string;
};

export type CategoryInput = {
  name: string;
  type: TransactionType;
  color: string;
  description?: string | null;
};
