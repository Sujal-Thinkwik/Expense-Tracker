import type { LedgerRow, Transaction } from "./transaction.types";

export const formatCurrency = (value: number) =>
  `₹ ${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-05" -> "05 Dec 2026". Parsed by hand so it never shifts with time zones. */
export const formatDate = (value: string) => {
  const [year, month, day] = value.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
};

/** Today as YYYY-MM-DD in the user's time zone. Call only in the browser (e.g. on click). */
export const todayISO = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Totals across all transactions. */
export const summarise = (transactions: Transaction[]) => {
  let credit = 0;
  let debit = 0;
  for (const t of transactions) {
    if (t.type === "CREDIT") credit += t.amount;
    else debit += t.amount;
  }
  return { credit, debit, balance: credit - debit };
};

/**
 * Adds the running balance to each transaction, like a bank statement.
 * Returned newest first.
 */
export const toLedger = (transactions: Transaction[]): LedgerRow[] => {
  const oldestFirst = [...transactions].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  );
  let balance = 0;
  const rows = oldestFirst.map((t) => {
    balance += t.type === "CREDIT" ? t.amount : -t.amount;
    return { ...t, balance };
  });
  return rows.reverse();
};
