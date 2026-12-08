/** Month helpers. A month is a "YYYY-MM" string; dates are "YYYY-MM-DD". */

const pad = (n: number) => String(n).padStart(2, "0");

/** The current month (server time), e.g. "2026-12". */
export const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
};

/** "2026-12", +1 -> "2027-01"; "2026-01", -1 -> "2025-12". */
export const shiftMonth = (month: string, by: number) => {
  const [year, m] = month.split("-").map(Number);
  const total = year * 12 + (m - 1) + by;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
};

/**
 * First day of the month and first day of the next one, for
 * `date >= from AND date < to`: "2026-12" -> ["2026-12-01", "2027-01-01"].
 */
export const monthRange = (month: string): [string, string] => [
  `${month}-01`,
  `${shiftMonth(month, 1)}-01`,
];
