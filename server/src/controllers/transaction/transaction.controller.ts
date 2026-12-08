import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import { findCategory } from "../../services/category.service.js";
import {
  createTransaction,
  getTransactionSummary,
  listTransactions,
} from "../../services/transaction.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { parseBody } from "../../utils/validation.js";
import {
  transactionListQuerySchema,
  transactionSchema,
} from "../../validators/transaction.schema.js";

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

  // The category must be the user's own, and of the same type
  // (a credit goes under a credit category).
  const category = await findCategory(userId, data.categoryId);
  if (!category) {
    res
      .status(400)
      .json(errorResponse("Category not found", "VALIDATION_ERROR", { categoryId: "Category not found" }));
    return;
  }
  if (category.type !== data.type) {
    const message = `Choose a ${data.type === "CREDIT" ? "credit" : "debit"} category`;
    res.status(400).json(errorResponse(message, "VALIDATION_ERROR", { categoryId: message }));
    return;
  }

  const transaction = await createTransaction(userId, data);
  res.status(201).json(successResponse("Transaction added", transaction));
};
