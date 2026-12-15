import { AppDataSource } from "../config/data-source.js";
import { Budget } from "../entities/budget.entity.js";
import type { BudgetRecord } from "../types/index.js";
import { monthRange } from "../utils/month.js";
import { getSpendingByCategory } from "./transaction.service.js";

const budgets = () => AppDataSource.getRepository(Budget);

/** All the user's budgets with what was spent in each during `month` ("YYYY-MM"). */
export async function listBudgets(userId: string, month: string) {
  const rows = await budgets().find({
    where: { userId },
    relations: { category: true },
    order: { category: { name: "ASC" } },
  });

  // What was spent per category that month (same query the dashboard uses).
  const [from, to] = monthRange(month);
  const spending = await getSpendingByCategory(userId, from, to);
  const spentByCategory = new Map(spending.map((row) => [row.categoryId, row.spent]));

  const items: BudgetRecord[] = rows.map((budget) => {
    const spent = spentByCategory.get(budget.categoryId) ?? 0;
    return {
      id: budget.id,
      amount: budget.amount,
      category: {
        id: budget.categoryId,
        name: budget.category!.name,
        color: budget.category!.color,
      },
      spent,
      remaining: budget.amount - spent,
    };
  });

  // Totals for the summary cards.
  const budget = items.reduce((sum, item) => sum + item.amount, 0);
  const spent = items.reduce((sum, item) => sum + item.spent, 0);

  return { month, budgets: items, totals: { budget, spent, remaining: budget - spent } };
}

/** One of the user's budgets (with its category), or null. */
export async function findBudget(userId: string, id: string) {
  return budgets().findOne({ where: { id, userId }, relations: { category: true } });
}

export async function createBudget(userId: string, categoryId: string, amount: number) {
  const result = await budgets().insert({ userId, categoryId, amount });
  return (result.identifiers[0] as { id: string }).id;
}

export async function updateBudget(id: string, amount: number) {
  await budgets().update(id, { amount });
}

export async function deleteBudget(id: string) {
  await budgets().delete(id);
}
