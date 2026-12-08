import { currentMonth, monthRange, shiftMonth } from "../utils/month.js";
import {
  getSpendingByCategory,
  getTransactionSummary,
  listTransactions,
} from "./transaction.service.js";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** % change from `before` to `now`, rounded; null when there's nothing to compare with. */
const percentChange = (now: number, before: number) =>
  before === 0 ? null : Math.round(((now - before) / Math.abs(before)) * 100);

/**
 * Everything the dashboard shows. It builds on the same functions as
 * Transaction History and Budgets, so the numbers always agree.
 */
export async function getDashboard(userId: string, year: number) {
  const thisMonth = currentMonth();
  const [thisMonthStart, nextMonthStart] = monthRange(thisMonth);
  const [lastMonthStart] = monthRange(shiftMonth(thisMonth, -1));

  const [allTime, thisMonthTotals, lastMonthTotals, untilLastMonth, monthly, byCategory, recent] =
    await Promise.all([
      // Summary cards: all-time totals, same as Transaction History.
      getTransactionSummary(userId),
      // For the "vs last month" chips.
      getTransactionSummary(userId, { from: thisMonthStart, to: nextMonthStart }),
      getTransactionSummary(userId, { from: lastMonthStart, to: thisMonthStart }),
      getTransactionSummary(userId, { to: thisMonthStart }), // balance at the end of last month

      // Income vs expenses chart: one summary per month of the year.
      Promise.all(
        MONTH_NAMES.map(async (name, index) => {
          const [from, to] = monthRange(`${year}-${String(index + 1).padStart(2, "0")}`);
          const { credit, debit } = await getTransactionSummary(userId, { from, to });
          return { month: name, credit, debit };
        }),
      ),

      // Spending by category chart: the whole year.
      getSpendingByCategory(userId, `${year}-01-01`, `${year + 1}-01-01`),

      // Recent expenses: the latest 5 debits, same list as Transaction History.
      listTransactions(userId, { type: "DEBIT", page: 1, limit: 5 }),
    ]);

  return {
    year,
    summary: {
      ...allTime,
      change: {
        credit: percentChange(thisMonthTotals.credit, lastMonthTotals.credit),
        debit: percentChange(thisMonthTotals.debit, lastMonthTotals.debit),
        balance: percentChange(allTime.balance, untilLastMonth.balance),
      },
    },
    monthly,
    byCategory: byCategory.map(({ name, color, spent }) => ({ name, color, spent })),
    recent: recent.items,
  };
}
