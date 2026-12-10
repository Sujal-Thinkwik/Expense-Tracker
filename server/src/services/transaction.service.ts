import { z } from "zod";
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

/** A "SUM(amount) per type" result, e.g. [{ type: "CREDIT", total: 500 }, { type: "DEBIT", total: 200 }]. */
type TotalByType = { type: TransactionType; total: number };

/** Turns the per-type totals into { credit, debit, balance }. */
const toSummary = (rows: TotalByType[]): TransactionSummary => {
  const credit = rows.find((row) => row.type === "CREDIT")?.total ?? 0;
  const debit = rows.find((row) => row.type === "DEBIT")?.total ?? 0;
  return { credit, debit, balance: credit - debit };
};

/** Total credit, total debit and balance across all the user's transactions. */
export async function getTransactionSummary(userId: string) {
  const result = await query<TotalByType>(
    `SELECT type, SUM(amount) AS total
     FROM transactions
     WHERE user_id = $1
     GROUP BY type`,
    [userId],
  );
  return toSummary(result.rows);
}

/** Same totals, for dates from `from` up to (not including) `to`, e.g. one month. */
export async function getSummaryBetween(userId: string, from: string, to: string) {
  const result = await query<TotalByType>(
    `SELECT type, SUM(amount) AS total
     FROM transactions
     WHERE user_id = $1 AND date >= $2 AND date < $3
     GROUP BY type`,
    [userId, from, to],
  );
  return toSummary(result.rows);
}

/** Same totals, for everything before `date`, e.g. the balance at the end of last month. */
export async function getSummaryBefore(userId: string, date: string) {
  const result = await query<TotalByType>(
    `SELECT type, SUM(amount) AS total
     FROM transactions
     WHERE user_id = $1 AND date < $2
     GROUP BY type`,
    [userId, date],
  );
  return toSummary(result.rows);
}

/** Credit and debit per day from `from` up to (not including) `to`; only days that have transactions. */
export async function getDailyTotals(userId: string, from: string, to: string) {
  const result = await query<{ date: string; type: TransactionType; total: number }>(
    `SELECT date, type, SUM(amount) AS total
     FROM transactions
     WHERE user_id = $1 AND date >= $2 AND date < $3
     GROUP BY date, type`,
    [userId, from, to],
  );
  return result.rows;
}

/** Total spent (debits) per category from `from` up to (not including) `to`. */
export async function getSpendingByCategory(userId: string, from: string, to: string) {
  const result = await query<{ categoryId: string; name: string; color: string; spent: number }>(
    `SELECT c.id AS "categoryId", c.name, c.color, SUM(t.amount) AS spent
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = $1 AND t.type = 'DEBIT' AND t.date >= $2 AND t.date < $3
     GROUP BY c.id, c.name, c.color
     ORDER BY spent DESC`,
    [userId, from, to],
  );
  return result.rows;
}

/**
 * The balance right after each of the user's transactions, like a bank statement.
 * Reads them oldest first and keeps a running total: id -> balance.
 */
async function getRunningBalances(userId: string) {
  const result = await query<{ id: string; type: TransactionType; amount: number }>(
    `SELECT id, type, amount
     FROM transactions
     WHERE user_id = $1
     ORDER BY date, created_at`,
    [userId],
  );

  const balances = new Map<string, number>();
  let balance = 0;
  for (const row of result.rows) {
    balance += row.type === "CREDIT" ? row.amount : -row.amount;
    balance = Math.round(balance * 100) / 100; // keep it to paise, no float drift
    balances.set(row.id, balance);
  }
  return balances;
}

/** One page of the user's transactions, newest first, each with its running balance. */
export async function listTransactions(userId: string, options: TransactionListQuery) {
  const { type, search, page, limit } = options;

  // Add a condition only for the filters that were given.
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

  // Balances come from all the user's transactions, so they stay right when the list is filtered.
  const balances = await getRunningBalances(userId);
  const items = rows.rows.map((row) => ({ ...toTransaction(row), balance: balances.get(row.id) ?? 0 }));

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

/** One of the user's transactions, or null if it isn't theirs / doesn't exist. */
export async function findTransaction(userId: string, id: string) {
  // Not a UUID: can't match any row (and Postgres would throw on it).
  if (!z.uuid().safeParse(id).success) return null;

  const result = await query<TransactionRow>(
    `${SELECT_TRANSACTION} WHERE t.id = $1 AND t.user_id = $2`,
    [id, userId],
  );
  return result.rows[0] ? toTransaction(result.rows[0]) : null;
}

export async function updateTransaction(id: string, data: TransactionInput) {
  await query(
    `UPDATE transactions
     SET category_id = $2, type = $3, amount = $4, date = $5, method = $6, note = $7, updated_at = NOW()
     WHERE id = $1`,
    [id, data.categoryId, data.type, data.amount, data.date, data.method, data.note],
  );

  const result = await query<TransactionRow>(`${SELECT_TRANSACTION} WHERE t.id = $1`, [id]);
  return toTransaction(result.rows[0]);
}

export async function deleteTransaction(id: string) {
  await query(`DELETE FROM transactions WHERE id = $1`, [id]);
}
