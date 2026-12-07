import type { TransactionType } from "./category.model.js";

export type RecurringEntryRecord = {
  id: string;
  categoryId: string;
  title: string;
  type: TransactionType;
  amount: number;
  dayOfMonth: number;
  /** YYYY-MM-DD */
  startDate: string;
  isActive: boolean;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string; color: string; type: TransactionType };
};

/**
 * Columns of "recurring_entries" (alias r) joined with its category (alias c).
 * amount comes back from Postgres as text, so it is cast to a number, and the
 * date is formatted as YYYY-MM-DD.
 */
export const RECURRING_ENTRY_COLUMNS = `
  r.id,
  r.category_id  AS "categoryId",
  r.title,
  r.type,
  r.amount::float8 AS amount,
  r.day_of_month AS "dayOfMonth",
  to_char(r.start_date, 'YYYY-MM-DD') AS "startDate",
  r.is_active    AS "isActive",
  r.note,
  r.created_at   AS "createdAt",
  r.updated_at   AS "updatedAt",
  json_build_object('id', c.id, 'name', c.name, 'color', c.color, 'type', c.type) AS category
`;
