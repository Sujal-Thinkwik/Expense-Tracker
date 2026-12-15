import { AppDataSource } from "../config/data-source.js";
import { Category } from "../entities/category.entity.js";
import type { CategoryRecord, TransactionType } from "../types/index.js";
import type { CategoryInput } from "../validators/category.schema.js";

const categories = () => AppDataSource.getRepository(Category);

/** The columns to load for a CategoryRecord (everything but user_id). */
const CATEGORY_SELECT = {
  id: true,
  name: true,
  type: true,
  color: true,
  description: true,
  createdAt: true,
  updatedAt: true,
} as const;

/** Picks the API fields out of a Category entity (drops userId). */
const toCategory = (category: Category): CategoryRecord => ({
  id: category.id,
  name: category.name,
  type: category.type,
  color: category.color,
  description: category.description ?? null,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

export async function listCategories(
  userId: string,
  type?: TransactionType,
): Promise<CategoryRecord[]> {
  return categories().find({
    select: CATEGORY_SELECT,
    where: { userId, ...(type && { type }) },
    order: { type: "ASC", name: "ASC" },
  });
}

export async function findCategory(userId: string, id: string): Promise<CategoryRecord | null> {
  return categories().findOne({ select: CATEGORY_SELECT, where: { id, userId } });
}

export async function createCategory(userId: string, data: CategoryInput): Promise<CategoryRecord> {
  const saved = await categories().save(
    categories().create({
      userId,
      name: data.name,
      type: data.type,
      color: data.color,
      description: data.description,
    }),
  );
  return toCategory(saved);
}

export async function updateCategory(id: string, data: CategoryInput): Promise<CategoryRecord> {
  await categories().update(id, {
    name: data.name,
    type: data.type,
    color: data.color,
    description: data.description,
  });
  return categories().findOneOrFail({ select: CATEGORY_SELECT, where: { id } });
}

export async function deleteCategory(id: string): Promise<void> {
  await categories().delete(id);
}
