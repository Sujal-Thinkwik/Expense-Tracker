import type { TransactionType } from "./category.model.js";

export type PaymentMethod = "CASH" | "BANK" | "UPI" | "CARD";

export type TransactionRecord = {
  id: string;
  type: TransactionType;
  amount: number;
  /** YYYY-MM-DD */
  date: string;
  method: PaymentMethod;
  note: string | null;
  category: { id: string; name: string; color: string };
  createdAt: Date;
};

/** A transaction plus the account balance right after it (like a bank statement). */
export type LedgerRecord = TransactionRecord & { balance: number };

export type TransactionSummary = { credit: number; debit: number; balance: number };

/** One row as the SELECT returns it (category fields still flat). */
export type TransactionRow = Omit<TransactionRecord, "category"> & {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
};

/** Columns of "transactions" (t) joined with "categories" (c), in camelCase. */
export const TRANSACTION_COLUMNS = `
  t.id,
  t.type,
  t.amount,
  t.date,
  t.method,
  t.note,
  t.created_at AS "createdAt",
  c.id    AS "categoryId",
  c.name  AS "categoryName",
  c.color AS "categoryColor"
`;

/** Groups the category fields into { category: { id, name, color } }. */
export const toTransaction = (row: TransactionRow): TransactionRecord => {
  const { categoryId, categoryName, categoryColor, ...transaction } = row;
  return { ...transaction, category: { id: categoryId, name: categoryName, color: categoryColor } };
};
