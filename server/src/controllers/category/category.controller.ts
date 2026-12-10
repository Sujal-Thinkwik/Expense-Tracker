import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import {
  createCategory,
  deleteCategory,
  findCategory,
  listCategories,
  updateCategory,
} from "../../services/category.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { isForeignKeyViolation, isUniqueViolation, parseBody } from "../../utils/validation.js";
import { categorySchema, transactionTypeSchema } from "../../validators/category.schema.js";

const DUPLICATE_MESSAGE = "A category with this name and type already exists";

// GET /categories?type=CREDIT|DEBIT
export const listCategoriesController = async (req: Request, res: Response) => {
  const type = transactionTypeSchema.safeParse(req.query.type);
  const categories = await listCategories(getUserId(res), type.success ? type.data : undefined);

  res.json(successResponse("Categories fetched", categories));
};

// POST /categories
export const createCategoryController = async (req: Request, res: Response) => {
  const data = parseBody(categorySchema, req.body, res);
  if (!data) return;

  try {
    const category = await createCategory(getUserId(res), data);
    res.status(201).json(successResponse("Category created", category));
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json(errorResponse(DUPLICATE_MESSAGE, "DUPLICATE"));
      return;
    }
    throw error;
  }
};

// PUT /categories/:id
export const updateCategoryController = async (req: Request<{ id: string }>, res: Response) => {
  const data = parseBody(categorySchema, req.body, res);
  if (!data) return;

  const existing = await findCategory(getUserId(res), req.params.id);
  if (!existing) {
    res.status(404).json(errorResponse("Category not found", "NOT_FOUND"));
    return;
  }

  try {
    const category = await updateCategory(existing.id, data);
    res.json(successResponse("Category updated", category));
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json(errorResponse(DUPLICATE_MESSAGE, "DUPLICATE"));
      return;
    }
    throw error;
  }
};

// DELETE /categories/:id
export const deleteCategoryController = async (req: Request<{ id: string }>, res: Response) => {
  const existing = await findCategory(getUserId(res), req.params.id);
  if (!existing) {
    res.status(404).json(errorResponse("Category not found", "NOT_FOUND"));
    return;
  }

  try {
    await deleteCategory(existing.id);
  } catch (error) {
    console.log("Error deleting category:", error);
    if (isForeignKeyViolation(error)) {
      res
        .status(409)
        .json(
          errorResponse(
            "This category has transactions, so it can't be deleted",
            "CATEGORY_IN_USE",
          ),
        );
      return;
    }
    throw error;
  }
  res.json(successResponse("Category deleted", { id: existing.id }));
};
