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

/**
 * Columns of "transactions" (alias t) joined with "categories" (alias c), in
 * the shape the API returns. NUMERIC is cast to float so it arrives as a
 * number, and DATE is formatted so it never shifts with time zones.
 */
export const TRANSACTION_COLUMNS = `
  t.id,
  t.type,
  t.amount::float8 AS amount,
  to_char(t.date, 'YYYY-MM-DD') AS date,
  t.method,
  t.note,
  json_build_object('id', c.id, 'name', c.name, 'color', c.color) AS category,
  t.created_at AS "createdAt"
`;
