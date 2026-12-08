import type { TransactionType } from "@/components/category/category.types";

export type { TransactionType };

export type PaymentMethod = "CASH" | "BANK" | "UPI" | "CARD";

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: "Cash",
  BANK: "Bank transfer",
  UPI: "UPI",
  CARD: "Card",
};

export const PAYMENT_METHOD_OPTIONS = (Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map(
  (value) => ({ value, label: PAYMENT_METHOD_LABEL[value] }),
);

/** A transaction as the API returns it. */
export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  /** YYYY-MM-DD */
  date: string;
  category: { id: string; name: string; color: string };
  method: PaymentMethod;
  note: string | null;
  createdAt: string;
};

/** A transaction plus the account balance right after it. */
export type LedgerRow = Transaction & { balance: number };

export type TransactionSummary = { credit: number; debit: number; balance: number };

export type TransactionFilter = "ALL" | TransactionType;

/** Body of POST /transactions. */
export type TransactionInput = {
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string;
  method: PaymentMethod;
  note: string | null;
};

/** Query of GET /transactions. */
export type TransactionListParams = {
  type?: TransactionType;
  search?: string;
  page: number;
  limit: number;
};
