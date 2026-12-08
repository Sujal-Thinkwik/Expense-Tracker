import { query } from "../config/database.js";
import { BUDGET_COLUMNS, type BudgetRecord, type BudgetRow } from "../models/budget.model.js";

const SELECT_BUDGET = `
  SELECT ${BUDGET_COLUMNS}
  FROM budgets b
  JOIN categories c ON c.id = b.category_id`;

/** "2026-12" -> first day of the month and of the next month: ["2026-12-01", "2027-01-01"]. */
const monthRange = (month: string) => {
  const [year, m] = month.split("-").map(Number);
  const next = m === 12 ? `${year + 1}-01` : `${year}-${String(m + 1).padStart(2, "0")}`;
  return [`${month}-01`, `${next}-01`];
};

/** The current month as "YYYY-MM" (server time). */
export const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

/** All the user's budgets with what was spent in each during `month` ("YYYY-MM"). */
export async function listBudgets(userId: string, month: string) {
  const budgets = await query<BudgetRow>(
    `${SELECT_BUDGET} WHERE b.user_id = $1 ORDER BY c.name`,
    [userId],
  );

  // Total debits per category in that month, e.g. [{ categoryId, spent: 4200 }]
  const [from, to] = monthRange(month);
  const spending = await query<{ categoryId: string; spent: number }>(
    `SELECT category_id AS "categoryId", SUM(amount) AS spent
     FROM transactions
     WHERE user_id = $1 AND type = 'DEBIT' AND date >= $2 AND date < $3
     GROUP BY category_id`,
    [userId, from, to],
  );
  const spentByCategory = new Map(spending.rows.map((row) => [row.categoryId, row.spent]));

  const items: BudgetRecord[] = budgets.rows.map((row) => {
    const spent = spentByCategory.get(row.categoryId) ?? 0;
    return {
      id: row.id,
      amount: row.amount,
      category: { id: row.categoryId, name: row.categoryName, color: row.categoryColor },
      spent,
      remaining: row.amount - spent,
    };
  });

  // Totals for the summary cards.
  const budget = items.reduce((sum, item) => sum + item.amount, 0);
  const spent = items.reduce((sum, item) => sum + item.spent, 0);

  return { month, budgets: items, totals: { budget, spent, remaining: budget - spent } };
}

export async function findBudget(userId: string, id: string) {
  const result = await query<BudgetRow>(`${SELECT_BUDGET} WHERE b.id = $1 AND b.user_id = $2`, [
    id,
    userId,
  ]);
  return result.rows[0] ?? null;
}

export async function createBudget(userId: string, categoryId: string, amount: number) {
  const result = await query<{ id: string }>(
    `INSERT INTO budgets (user_id, category_id, amount) VALUES ($1, $2, $3) RETURNING id`,
    [userId, categoryId, amount],
  );
  return result.rows[0].id;
}

export async function updateBudget(id: string, amount: number) {
  await query(`UPDATE budgets SET amount = $2, updated_at = NOW() WHERE id = $1`, [id, amount]);
}

export async function deleteBudget(id: string) {
  await query(`DELETE FROM budgets WHERE id = $1`, [id]);
}
