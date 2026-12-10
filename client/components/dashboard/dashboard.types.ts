import type { LedgerRow, TransactionSummary } from "@/components/transaction/transaction.types";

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
