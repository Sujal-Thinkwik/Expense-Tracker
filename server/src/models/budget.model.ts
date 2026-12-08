/** A budget row joined with its category (category fields still flat). */
export type BudgetRow = {
  id: string;
  amount: number;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
};

/** A budget as the API returns it, with this month's spending. */
export type BudgetRecord = {
  id: string;
  /** The monthly limit. */
  amount: number;
  category: { id: string; name: string; color: string };
  /** Debits in this category during the month. */
  spent: number;
  /** amount − spent; negative when over budget. */
  remaining: number;
};

/** Columns of "budgets" (b) joined with "categories" (c), in camelCase. */
export const BUDGET_COLUMNS = `
  b.id,
  b.amount,
  c.id    AS "categoryId",
  c.name  AS "categoryName",
  c.color AS "categoryColor"
`;
