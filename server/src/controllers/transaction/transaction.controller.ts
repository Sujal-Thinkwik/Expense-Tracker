import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import { findCategory } from "../../services/category.service.js";
import {
  createTransaction,
  deleteTransaction,
  findTransaction,
  getTransactionSummary,
  listTransactions,
  updateTransaction,
} from "../../services/transaction.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { parseBody } from "../../utils/validation.js";
import {
  type TransactionInput,
  transactionListQuerySchema,
  transactionPatchSchema,
  transactionSchema,
} from "../../validators/transaction.schema.js";

const notFound = (res: Response) =>
  res.status(404).json(errorResponse("Transaction not found", "NOT_FOUND"));

/**
 * The category must be the user's own, and of the same type as the transaction
 * (a credit goes under a credit category). Sends a 400 and returns false if not.
 */
const checkCategory = async (userId: string, data: TransactionInput, res: Response) => {
  const category = await findCategory(userId, data.categoryId);
  if (!category) {
    res
      .status(400)
      .json(errorResponse("Category not found", "VALIDATION_ERROR", { categoryId: "Category not found" }));
    return false;
  }
  if (category.type !== data.type) {
    const message = `Choose a ${data.type === "CREDIT" ? "credit" : "debit"} category`;
    res.status(400).json(errorResponse(message, "VALIDATION_ERROR", { categoryId: message }));
    return false;
  }
  return true;
};

// GET /transactions/summary  -> totals for the summary cards
export const transactionSummaryController = async (_req: Request, res: Response) => {
  const summary = await getTransactionSummary(getUserId(res));
  res.json(successResponse("Transaction summary fetched", summary));
};

// GET /transactions?type=CREDIT|DEBIT&search=&page=1&limit=10  -> the table
export const listTransactionsController = async (req: Request, res: Response) => {
  const options = transactionListQuerySchema.parse(req.query);
  const result = await listTransactions(getUserId(res), options);
  res.json(successResponse("Transactions fetched", result));
};

// POST /transactions  -> add a credit or debit
export const createTransactionController = async (req: Request, res: Response) => {
  const data = parseBody(transactionSchema, req.body, res);
  if (!data) return;

  const userId = getUserId(res);
  if (!(await checkCategory(userId, data, res))) return;

  const transaction = await createTransaction(userId, data);
  res.status(201).json(successResponse("Transaction added", transaction));
};

// PATCH /transactions/:id  -> change only the fields sent, e.g. { "amount": 250 }
export const updateTransactionController = async (req: Request<{ id: string }>, res: Response) => {
  const changes = parseBody(transactionPatchSchema, req.body, res);
  if (!changes) return;

  const userId = getUserId(res);
  const existing = await findTransaction(userId, req.params.id);
  if (!existing) {
    notFound(res);
    return;
  }

  // The saved values with the changes on top; then checked like a new one.
  const merged: TransactionInput = {
    type: existing.type,
    amount: existing.amount,
    categoryId: existing.category.id,
    date: existing.date,
    method: existing.method,
    note: existing.note,
    ...changes,
  };
  if (!(await checkCategory(userId, merged, res))) return;

  const transaction = await updateTransaction(existing.id, merged);
  res.json(successResponse("Transaction updated", transaction));
};

// DELETE /transactions/:id
export const deleteTransactionController = async (req: Request<{ id: string }>, res: Response) => {
  const existing = await findTransaction(getUserId(res), req.params.id);
  if (!existing) {
    notFound(res);
    return;
  }

  await deleteTransaction(existing.id);
  res.json(successResponse("Transaction deleted", { id: existing.id }));
};
