import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import {
  createBudget,
  deleteBudget,
  findBudget,
  listBudgets,
  updateBudget,
} from "../../services/budget.service.js";
import { findCategory } from "../../services/category.service.js";
import { currentMonth } from "../../utils/month.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { isUniqueViolation, parseBody } from "../../utils/validation.js";
import {
  budgetMonthSchema,
  createBudgetSchema,
  updateBudgetSchema,
} from "../../validators/budget.schema.js";

const notFound = (res: Response) =>
  res.status(404).json(errorResponse("Budget not found", "NOT_FOUND"));

// GET /budgets?month=YYYY-MM  -> budgets with spent / remaining for that month
export const listBudgetsController = async (req: Request, res: Response) => {
  const month = budgetMonthSchema.parse(req.query.month) ?? currentMonth();
  const result = await listBudgets(getUserId(res), month);
  res.json(successResponse("Budgets fetched", result));
};

// POST /budgets  -> { categoryId, amount }
export const createBudgetController = async (req: Request, res: Response) => {
  const data = parseBody(createBudgetSchema, req.body, res);
  if (!data) return;

  const userId = getUserId(res);

  // Only for the user's own debit (spending) categories.
  const category = await findCategory(userId, data.categoryId);
  if (!category || category.type !== "DEBIT") {
    const message = category ? "Budgets are only for debit categories" : "Category not found";
    res.status(400).json(errorResponse(message, "VALIDATION_ERROR", { categoryId: message }));
    return;
  }

  try {
    const id = await createBudget(userId, data.categoryId, data.amount);
    res.status(201).json(successResponse("Budget added", { id }));
  } catch (error) {
    if (isUniqueViolation(error)) {
      const message = "This category already has a budget";
      res.status(409).json(errorResponse(message, "DUPLICATE", { categoryId: message }));
      return;
    }
    throw error;
  }
};

// PUT /budgets/:id  -> { amount }
export const updateBudgetController = async (req: Request<{ id: string }>, res: Response) => {
  const data = parseBody(updateBudgetSchema, req.body, res);
  if (!data) return;

  const budget = await findBudget(getUserId(res), req.params.id);
  if (!budget) {
    notFound(res);
    return;
  }

  await updateBudget(budget.id, data.amount);
  res.json(successResponse("Budget updated", { id: budget.id }));
};

// DELETE /budgets/:id
export const deleteBudgetController = async (req: Request<{ id: string }>, res: Response) => {
  const budget = await findBudget(getUserId(res), req.params.id);
  if (!budget) {
    notFound(res);
    return;
  }

  await deleteBudget(budget.id);
  res.json(successResponse("Budget deleted", { id: budget.id }));
};
