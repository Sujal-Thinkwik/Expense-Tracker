import { currentMonth, monthRange, shiftMonth } from "../utils/month.js";
import {
  getDailyTotals,
  getSpendingByCategory,
  getSummaryBefore,
  getSummaryBetween,
  getTransactionSummary,
  listTransactions,
} from "./transaction.service.js";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** % change from `before` to `now`, rounded; null when there's nothing to compare with. */
const percentChange = (now: number, before: number) =>
  before === 0 ? null : Math.round(((now - before) / Math.abs(before)) * 100);

/**
 * One entry for every day of `month` ("YYYY-MM"), e.g. { day: "5 Dec", credit, debit };
 * days without transactions are 0, so the chart line covers the whole month.
 */
const fillMonthDays = (
  month: string,
  rows: { date: string; type: "CREDIT" | "DEBIT"; total: number }[],
) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const monthName = MONTH_NAMES[monthNumber - 1];

  return Array.from({ length: daysInMonth }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, "0")}`;
    const total = (type: "CREDIT" | "DEBIT") =>
      rows.find((row) => row.date === date && row.type === type)?.total ?? 0;
    return { day: `${index + 1} ${monthName}`, credit: total("CREDIT"), debit: total("DEBIT") };
  });
};

/**
 * Everything the dashboard shows. It builds on the same functions as
 * Transaction History and Budgets, so the numbers always agree.
 */
export async function getDashboard(userId: string, year: number) {
  const thisMonth = currentMonth();
  const [thisMonthStart, nextMonthStart] = monthRange(thisMonth);
  const [lastMonthStart] = monthRange(shiftMonth(thisMonth, -1));

  const [allTime, thisMonthTotals, lastMonthTotals, untilLastMonth, monthly, byCategory, recent, daily] =
    await Promise.all([
      // Summary cards: all-time totals, same as Transaction History.
      getTransactionSummary(userId),
      // For the "vs last month" chips.
      getSummaryBetween(userId, thisMonthStart, nextMonthStart),
      getSummaryBetween(userId, lastMonthStart, thisMonthStart),
      getSummaryBefore(userId, thisMonthStart), // balance at the end of last month

      // Income vs expenses chart: one summary per month of the year.
      Promise.all(
        MONTH_NAMES.map(async (name, index) => {
          const [from, to] = monthRange(`${year}-${String(index + 1).padStart(2, "0")}`);
          const { credit, debit } = await getSummaryBetween(userId, from, to);
          return { month: name, credit, debit };
        }),
      ),

      // Spending by category chart: the whole year.
      getSpendingByCategory(userId, `${year}-01-01`, `${year + 1}-01-01`),

      // Recent expenses: the latest 5 debits, same list as Transaction History.
      listTransactions(userId, { type: "DEBIT", page: 1, limit: 5 }),

      // Income vs expenses chart, "This month": per day of the current month.
      getDailyTotals(userId, thisMonthStart, nextMonthStart),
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
    thisMonth: { month: thisMonth, days: fillMonthDays(thisMonth, daily) },
    byCategory: byCategory.map(({ name, color, spent }) => ({ name, color, spent })),
    recent: recent.items,
  };
}
