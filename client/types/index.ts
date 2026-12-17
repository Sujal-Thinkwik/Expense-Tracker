// Shared data shapes used by services (API layer) and components.
// Type-only: constants and helpers live with the module that uses them.

/* ----------------------------- Categories ----------------------------- */

export type TransactionType = "CREDIT" | "DEBIT";

/** Table filter: every category, or one type. */
export type CategoryFilter = "ALL" | TransactionType;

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

/* ---------------------------- Transactions ---------------------------- */

export type PaymentMethod = "CASH" | "BANK" | "UPI" | "CARD";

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

/* ------------------------------- Budgets ------------------------------ */

export type Budget = {
  id: string;
  /** Monthly limit. */
  amount: number;
  category: { id: string; name: string; color: string };
  /** Spent in this category during the month. */
  spent: number;
  /** amount − spent; negative when over budget. */
  remaining: number;
};

export type BudgetTotals = { budget: number; spent: number; remaining: number };

export type BudgetMonth = {
  /** "YYYY-MM" */
  month: string;
  budgets: Budget[];
  totals: BudgetTotals;
};

/* ------------------------------ Dashboard ----------------------------- */

export type Dashboard = {
  year: number;
  /** All-time totals, plus % change this month vs last month (null = nothing to compare). */
  summary: TransactionSummary & {
    change: { credit: number | null; debit: number | null; balance: number | null };
  };
  /** One entry per month of the year. */
  monthly: { month: string; credit: number; debit: number }[];
  /** The current month ("YYYY-MM"), one entry per day, e.g. { day: "5 Dec", ... }. */
  thisMonth: { month: string; days: { day: string; credit: number; debit: number }[] };
  /** Spending per category over the year, biggest first. */
  byCategory: { name: string; color: string; spent: number }[];
  /** Latest 5 debits. */
  recent: LedgerRow[];
};
