import { query } from "../config/database.js";
import {
  CATEGORY_COLUMNS,
  type CategoryRecord,
  type TransactionType,
} from "../models/category.model.js";
import type { CategoryInput } from "../validators/category.schema.js";

// Each category with the number of fixed entries that use it.
const SELECT_CATEGORY = `
  SELECT ${CATEGORY_COLUMNS},
    (SELECT COUNT(*)::int FROM recurring_entries r WHERE r.category_id = c.id) AS "usageCount"
  FROM categories c
`;

export async function listCategories(userId: string, type?: TransactionType) {
  const result = type
    ? await query<CategoryRecord>(
        `${SELECT_CATEGORY} WHERE c.user_id = $1 AND c.type = $2 ORDER BY c.type, c.name`,
        [userId, type],
      )
    : await query<CategoryRecord>(
        `${SELECT_CATEGORY} WHERE c.user_id = $1 ORDER BY c.type, c.name`,
        [userId],
      );
  return result.rows;
}

export async function findCategory(userId: string, id: string) {
  const result = await query<CategoryRecord>(
    `${SELECT_CATEGORY} WHERE c.id = $1 AND c.user_id = $2`,
    [id, userId],
  );
  return result.rows[0] ?? null;
}

export async function createCategory(userId: string, data: CategoryInput) {
  const result = await query<CategoryRecord>(
    `INSERT INTO categories AS c (user_id, name, type, color, description)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${CATEGORY_COLUMNS}, 0 AS "usageCount"`,
    [userId, data.name, data.type, data.color, data.description],
  );
  return result.rows[0];
}

export async function updateCategory(id: string, data: CategoryInput) {
  await query(
    `UPDATE categories
     SET name = $2, type = $3, color = $4, description = $5, updated_at = NOW()
     WHERE id = $1`,
    [id, data.name, data.type, data.color, data.description],
  );
  const result = await query<CategoryRecord>(`${SELECT_CATEGORY} WHERE c.id = $1`, [id]);
  return result.rows[0];
}

export async function deleteCategory(id: string) {
  await query(`DELETE FROM categories WHERE id = $1`, [id]);
}
