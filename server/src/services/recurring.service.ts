import { query } from "../config/database.js";
import { RECURRING_ENTRY_COLUMNS, type RecurringEntryRecord } from "../models/recurring.model.js";
import type { RecurringEntryInput } from "../validators/recurring.schema.js";

const SELECT_ENTRY = `
  SELECT ${RECURRING_ENTRY_COLUMNS}
  FROM recurring_entries r
  JOIN categories c ON c.id = r.category_id
`;

export async function listRecurringEntries(userId: string) {
  const result = await query<RecurringEntryRecord>(
    `${SELECT_ENTRY} WHERE r.user_id = $1 ORDER BY r.type, r.day_of_month, r.title`,
    [userId],
  );
  return result.rows;
}

export async function findRecurringEntry(userId: string, id: string) {
  const result = await query<RecurringEntryRecord>(
    `${SELECT_ENTRY} WHERE r.id = $1 AND r.user_id = $2`,
    [id, userId],
  );
  return result.rows[0] ?? null;
}

const getEntry = async (id: string) => {
  const result = await query<RecurringEntryRecord>(`${SELECT_ENTRY} WHERE r.id = $1`, [id]);
  return result.rows[0];
};

export async function createRecurringEntry(userId: string, data: RecurringEntryInput) {
  const result = await query<{ id: string }>(
    `INSERT INTO recurring_entries
       (user_id, category_id, title, type, amount, day_of_month, start_date, is_active, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [
      userId,
      data.categoryId,
      data.title,
      data.type,
      data.amount,
      data.dayOfMonth,
      data.startDate,
      data.isActive,
      data.note,
    ],
  );
  return getEntry(result.rows[0].id);
}

export async function updateRecurringEntry(id: string, data: RecurringEntryInput) {
  await query(
    `UPDATE recurring_entries
     SET category_id = $2, title = $3, type = $4, amount = $5, day_of_month = $6,
         start_date = $7, is_active = $8, note = $9, updated_at = NOW()
     WHERE id = $1`,
    [
      id,
      data.categoryId,
      data.title,
      data.type,
      data.amount,
      data.dayOfMonth,
      data.startDate,
      data.isActive,
      data.note,
    ],
  );
  return getEntry(id);
}

export async function deleteRecurringEntry(id: string) {
  await query(`DELETE FROM recurring_entries WHERE id = $1`, [id]);
}
