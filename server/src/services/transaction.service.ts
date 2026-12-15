import { Brackets } from "typeorm";
import { z } from "zod";
import { AppDataSource } from "../config/data-source.js";
import type { TransactionType } from "../entities/enums.js";
import { Transaction } from "../entities/transaction.entity.js";
import type { TransactionRecord, TransactionSummary } from "../types/index.js";
import type { TransactionInput, TransactionListQuery } from "../validators/transaction.schema.js";

const transactions = () => AppDataSource.getRepository(Transaction);

/** Shapes a Transaction entity (loaded with its category) for the API. */
const toTransaction = (transaction: Transaction): TransactionRecord => {
  const { category } = transaction;
  if (!category) throw new Error(`Transaction ${transaction.id} was loaded without its category`);
  return {
    id: transaction.id,
    type: transaction.type,
    amount: transaction.amount,
    date: transaction.date,
    method: transaction.method,
    note: transaction.note,
    createdAt: transaction.createdAt,
    category: { id: category.id, name: category.name, color: category.color },
  };
};

/** A transaction query (alias t) with its category joined and loaded (alias c). */
const withCategory = () =>
  transactions().createQueryBuilder("t").innerJoinAndSelect("t.category", "c");

/** A "SUM(amount) per type" result, e.g. [{ type: "CREDIT", total: 500 }, { type: "DEBIT", total: 200 }]. */
type TotalByType = { type: TransactionType; total: number };

/** Turns the per-type totals into { credit, debit, balance }. */
const toSummary = (rows: TotalByType[]): TransactionSummary => {
  const credit = rows.find((row) => row.type === "CREDIT")?.total ?? 0;
  const debit = rows.find((row) => row.type === "DEBIT")?.total ?? 0;
  return { credit, debit, balance: credit - debit };
};

/** Credit and debit totals for the user, optionally limited to `from <= date < to`. */
async function totalsByType(userId: string, range: { from?: string; to?: string } = {}) {
  const qb = transactions()
    .createQueryBuilder("t")
    .select("t.type", "type")
    .addSelect("SUM(t.amount)", "total")
    .where("t.userId = :userId", { userId })
    .groupBy("t.type");

  if (range.from) qb.andWhere("t.date >= :from", { from: range.from });
  if (range.to) qb.andWhere("t.date < :to", { to: range.to });

  return toSummary(await qb.getRawMany<TotalByType>());
}

/** Total credit, total debit and balance across all the user's transactions. */
export async function getTransactionSummary(userId: string) {
  return totalsByType(userId);
}

/** Same totals, for dates from `from` up to (not including) `to`, e.g. one month. */
export async function getSummaryBetween(userId: string, from: string, to: string) {
  return totalsByType(userId, { from, to });
}

/** Same totals, for everything before `date`, e.g. the balance at the end of last month. */
export async function getSummaryBefore(userId: string, date: string) {
  return totalsByType(userId, { to: date });
}

/** Credit and debit per day from `from` up to (not including) `to`; only days that have transactions. */
export async function getDailyTotals(userId: string, from: string, to: string) {
  return transactions()
    .createQueryBuilder("t")
    .select("t.date", "date")
    .addSelect("t.type", "type")
    .addSelect("SUM(t.amount)", "total")
    .where("t.userId = :userId", { userId })
    .andWhere("t.date >= :from AND t.date < :to", { from, to })
    .groupBy("t.date")
    .addGroupBy("t.type")
    .getRawMany<{ date: string; type: TransactionType; total: number }>();
}

/** Total spent (debits) per category from `from` up to (not including) `to`. */
export async function getSpendingByCategory(userId: string, from: string, to: string) {
  return transactions()
    .createQueryBuilder("t")
    .innerJoin("t.category", "c")
    .select("c.id", "categoryId")
    .addSelect("c.name", "name")
    .addSelect("c.color", "color")
    .addSelect("SUM(t.amount)", "spent")
    .where("t.userId = :userId", { userId })
    .andWhere("t.type = :type", { type: "DEBIT" })
    .andWhere("t.date >= :from AND t.date < :to", { from, to })
    .groupBy("c.id")
    .addGroupBy("c.name")
    .addGroupBy("c.color")
    .orderBy("spent", "DESC")
    .getRawMany<{ categoryId: string; name: string; color: string; spent: number }>();
}

/**
 * The balance right after each of the user's transactions, like a bank statement.
 * Reads them oldest first and keeps a running total: id -> balance.
 */
async function getRunningBalances(userId: string) {
  const rows = await transactions().find({
    select: { id: true, type: true, amount: true },
    where: { userId },
    order: { date: "ASC", createdAt: "ASC" },
  });

  const balances = new Map<string, number>();
  let balance = 0;
  for (const row of rows) {
    balance += row.type === "CREDIT" ? row.amount : -row.amount;
    balance = Math.round(balance * 100) / 100; // keep it to paise, no float drift
    balances.set(row.id, balance);
  }
  return balances;
}

/** One page of the user's transactions, newest first, each with its running balance. */
export async function listTransactions(userId: string, options: TransactionListQuery) {
  const { type, search, page, limit } = options;

  const qb = withCategory().where("t.userId = :userId", { userId });

  // Add a condition only for the filters that were given.
  if (type) qb.andWhere("t.type = :type", { type });
  if (search) {
    qb.andWhere(
      new Brackets((or) =>
        or.where("c.name ILIKE :search", { search: `%${search}%` }).orWhere("t.note ILIKE :search"),
      ),
    );
  }

  // offset/limit (not skip/take): each row joins exactly one category, so plain
  // LIMIT/OFFSET is correct and avoids TypeORM's extra DISTINCT sub-query.
  const [rows, total] = await qb
    .orderBy("t.date", "DESC")
    .addOrderBy("t.createdAt", "DESC")
    .offset((page - 1) * limit)
    .limit(limit)
    .getManyAndCount();

  // Balances come from all the user's transactions, so they stay right when the list is filtered.
  const balances = await getRunningBalances(userId);
  const items = rows.map((row) => ({ ...toTransaction(row), balance: balances.get(row.id) ?? 0 }));

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

/** A transaction with its category, by id (no ownership check). */
async function getTransaction(id: string) {
  return toTransaction(await withCategory().where("t.id = :id", { id }).getOneOrFail());
}

export async function createTransaction(userId: string, data: TransactionInput) {
  const result = await transactions().insert({
    userId,
    categoryId: data.categoryId,
    type: data.type,
    amount: data.amount,
    date: data.date,
    method: data.method,
    note: data.note,
  });
  return getTransaction((result.identifiers[0] as { id: string }).id);
}

/** One of the user's transactions, or null if it isn't theirs / doesn't exist. */
export async function findTransaction(userId: string, id: string) {
  // Not a UUID: can't match any row (and Postgres would throw on it).
  if (!z.uuid().safeParse(id).success) return null;

  const row = await withCategory()
    .where("t.id = :id", { id })
    .andWhere("t.userId = :userId", { userId })
    .getOne();
  return row ? toTransaction(row) : null;
}

export async function updateTransaction(id: string, data: TransactionInput) {
  await transactions().update(id, {
    categoryId: data.categoryId,
    type: data.type,
    amount: data.amount,
    date: data.date,
    method: data.method,
    note: data.note,
  });
  return getTransaction(id);
}

export async function deleteTransaction(id: string) {
  await transactions().delete(id);
}
