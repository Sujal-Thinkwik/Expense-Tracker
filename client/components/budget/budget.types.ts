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

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12" -> "December 2026" */
export const formatMonth = (month: string) => {
  const [year, m] = month.split("-").map(Number);
  return `${MONTHS[m - 1]} ${year}`;
};

/** "2026-12", +1 -> "2027-01"; "2026-01", -1 -> "2025-12" */
export const shiftMonth = (month: string, by: 1 | -1) => {
  const [year, m] = month.split("-").map(Number);
  const total = year * 12 + (m - 1) + by;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
};

/** Progress colour: fine, getting close (80%+), over. */
export const usageColor = (spent: number, amount: number) => {
  const used = spent / amount;
  if (used > 1) return "red";
  if (used >= 0.8) return "orange";
  return "teal";
};
