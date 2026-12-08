import { query } from "../config/database.js";
import type { TransactionType } from "../models/category.model.js";
import {
  TRANSACTION_COLUMNS,
  type TransactionRow,
  type TransactionSummary,
  toTransaction,
} from "../models/transaction.model.js";
import type { TransactionInput, TransactionListQuery } from "../validators/transaction.schema.js";

const SELECT_TRANSACTION = `
  SELECT ${TRANSACTION_COLUMNS}
  FROM transactions t
  JOIN categories c ON c.id = t.category_id`;

/**
 * Total credit, total debit and balance (credit − debit).
 *
 * - Without `upToId`: across all the user's transactions (the summary cards).
 * - With `upToId`: only transactions up to and including that one, oldest
 *   first by date then time added — i.e. the running balance after it.
 */
export async function getTransactionSummary(
  userId: string,
  upToId?: string,
): Promise<TransactionSummary> {
  const params: unknown[] = [userId];
  let upTo = "";
  if (upToId) {
    params.push(upToId);
    // Same date and earlier, or same date added earlier (or the transaction itself).
    upTo = `AND (date, created_at) <= (SELECT date, created_at FROM transactions WHERE id = $2)`;
  }

  // One row per type, e.g. [{ type: "CREDIT", total: 50000 }, { type: "DEBIT", total: 2500 }]
  const result = await query<{ type: TransactionType; total: number }>(
    `SELECT type, SUM(amount) AS total
     FROM transactions
     WHERE user_id = $1 ${upTo}
     GROUP BY type`,
    params,
  );

  const credit = result.rows.find((row) => row.type === "CREDIT")?.total ?? 0;
  const debit = result.rows.find((row) => row.type === "DEBIT")?.total ?? 0;
  return { credit, debit, balance: credit - debit };
}

/** One page of the user's transactions, newest first, each with its running balance. */
export async function listTransactions(userId: string, options: TransactionListQuery) {
  const { type, search, page, limit } = options;

  // Build the WHERE clause from only the filters that were given.
  const conditions = ["t.user_id = $1"];
  const params: unknown[] = [userId];

  if (type) {
    params.push(type);
    conditions.push(`t.type = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(c.name ILIKE $${params.length} OR t.note ILIKE $${params.length})`);
  }
  const where = conditions.join(" AND ");

  // limit and page are whole numbers checked by the validator, so they're safe to inline.
  const rows = await query<TransactionRow>(
    `${SELECT_TRANSACTION}
     WHERE ${where}
     ORDER BY t.date DESC, t.created_at DESC
     LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
    params,
  );

  const count = await query<{ total: string }>(
    `SELECT COUNT(*) AS total
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE ${where}`,
    params,
  );
  const total = Number(count.rows[0].total);

  // Running balance after each row on this page, using the summary query above.
  // It counts all the user's transactions up to that row, so it's right even
  // when the list is filtered or searched.
  const items = await Promise.all(
    rows.rows.map(async (row) => {
      const { balance } = await getTransactionSummary(userId, row.id);
      return { ...toTransaction(row), balance };
    }),
  );

  return {
    items,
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

  const result = await query<TransactionRow>(`${SELECT_TRANSACTION} WHERE t.id = $1`, [
    inserted.rows[0].id,
  ]);
  return toTransaction(result.rows[0]);
}
