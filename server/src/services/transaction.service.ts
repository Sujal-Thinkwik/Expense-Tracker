import { query } from "../config/database.js";
import {
  type LedgerRecord,
  TRANSACTION_COLUMNS,
  type TransactionRecord,
  type TransactionSummary,
} from "../models/transaction.model.js";
import type { TransactionInput, TransactionListQuery } from "../validators/transaction.schema.js";

/** Escapes % and _ so the search text is matched literally by ILIKE. */
const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

/** Totals for the summary cards: all money in, all money out, and what's left. */
export async function getTransactionSummary(userId: string): Promise<TransactionSummary> {
  const result = await query<TransactionSummary>(
    `SELECT
       COALESCE(SUM(amount) FILTER (WHERE type = 'CREDIT'), 0)::float8 AS credit,
       COALESCE(SUM(amount) FILTER (WHERE type = 'DEBIT'), 0)::float8  AS debit,
       COALESCE(SUM(CASE WHEN type = 'CREDIT' THEN amount ELSE -amount END), 0)::float8 AS balance
     FROM transactions
     WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0];
}

/**
 * One page of the user's transactions, newest first, each with the running
 * balance after it. The balance is worked out over ALL the user's
 * transactions before filtering, so it stays correct with a filter or search.
 */
export async function listTransactions(userId: string, options: TransactionListQuery) {
  const { type, search, page, limit } = options;
  const params = [userId, type ?? null, search ? likePattern(search) : null];

  // Same filter for the rows and the count.
  const where = `
    ($2::transaction_type IS NULL OR t.type = $2)
    AND ($3::text IS NULL OR c.name ILIKE $3 OR t.note ILIKE $3)`;

  const rows = await query<LedgerRecord>(
    `WITH t AS (
       SELECT *,
         SUM(CASE WHEN type = 'CREDIT' THEN amount ELSE -amount END)
           OVER (ORDER BY date, created_at, id) AS balance
       FROM transactions
       WHERE user_id = $1
     )
     SELECT ${TRANSACTION_COLUMNS}, t.balance::float8 AS balance
     FROM t
     JOIN categories c ON c.id = t.category_id
     WHERE ${where}
     ORDER BY t.date DESC, t.created_at DESC, t.id DESC
     LIMIT $4 OFFSET $5`,
    [...params, limit, (page - 1) * limit],
  );

  const count = await query<{ total: number }>(
    `SELECT COUNT(*)::int AS total
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = $1 AND ${where}`,
    params,
  );
  const total = count.rows[0].total;

  return {
    items: rows.rows,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function createTransaction(userId: string, data: TransactionInput) {
  const inserted = await query<{ id: string }>(
    `INSERT INTO transactions (user_id, category_id, type, amount, date, method, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [userId, data.categoryId, data.type, data.amount, data.date, data.method, data.note],
  );
  const result = await query<TransactionRecord>(
    `SELECT ${TRANSACTION_COLUMNS}
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.id = $1`,
    [inserted.rows[0].id],
  );
  return result.rows[0];
}
