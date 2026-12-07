import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import { findCategory } from "../../services/category.service.js";
import {
  createRecurringEntry,
  deleteRecurringEntry,
  findRecurringEntry,
  listRecurringEntries,
  updateRecurringEntry,
} from "../../services/recurring.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { parseBody } from "../../utils/validation.js";
import { type RecurringEntryInput, recurringEntrySchema } from "../../validators/recurring.schema.js";

/** Checks the category belongs to the user and matches the entry's type. */
const validateCategory = async (userId: string, data: RecurringEntryInput, res: Response) => {
  const category = await findCategory(userId, data.categoryId);

  if (!category) {
    res.status(400).json(
      errorResponse("Please choose a valid category", "VALIDATION_ERROR", {
        categoryId: "Category not found",
      }),
    );
    return false;
  }

  if (category.type !== data.type) {
    res.status(400).json(
      errorResponse(
        `"${category.name}" is an ${category.type === "CREDIT" ? "income" : "expense"} category`,
        "VALIDATION_ERROR",
        { categoryId: "Category type does not match the entry type" },
      ),
    );
    return false;
  }

  return true;
};

// GET /recurring-entries
export const listRecurringEntriesController = async (_req: Request, res: Response) => {
  const entries = await listRecurringEntries(getUserId(res));
  res.json(successResponse("Entries fetched", entries));
};

// POST /recurring-entries
export const createRecurringEntryController = async (req: Request, res: Response) => {
  const data = parseBody(recurringEntrySchema, req.body, res);
  if (!data) return;

  const userId = getUserId(res);
  if (!(await validateCategory(userId, data, res))) return;

  const entry = await createRecurringEntry(userId, data);
  res.status(201).json(successResponse("Entry created", entry));
};

// PUT /recurring-entries/:id
export const updateRecurringEntryController = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const data = parseBody(recurringEntrySchema, req.body, res);
  if (!data) return;

  const userId = getUserId(res);
  const existing = await findRecurringEntry(userId, req.params.id);
  if (!existing) {
    res.status(404).json(errorResponse("Entry not found", "NOT_FOUND"));
    return;
  }

  if (!(await validateCategory(userId, data, res))) return;

  const entry = await updateRecurringEntry(existing.id, data);
  res.json(successResponse("Entry updated", entry));
};

// DELETE /recurring-entries/:id
export const deleteRecurringEntryController = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const existing = await findRecurringEntry(getUserId(res), req.params.id);
  if (!existing) {
    res.status(404).json(errorResponse("Entry not found", "NOT_FOUND"));
    return;
  }

  await deleteRecurringEntry(existing.id);
  res.json(successResponse("Entry deleted", { id: existing.id }));
};
