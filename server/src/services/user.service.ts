import { query } from "../config/database.js";
import { type CreateUserInput, USER_COLUMNS, type UserRecord } from "../models/user.model.js";

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const result = await query<UserRecord>(
    `SELECT ${USER_COLUMNS} FROM users WHERE email = $1 LIMIT 1`,
    [email.toLowerCase().trim()],
  );
  return result.rows[0] ?? null;
}

export async function createUser({
  firstName,
  lastName,
  email,
  password,
}: CreateUserInput): Promise<UserRecord> {
  const result = await query<UserRecord>(
    `INSERT INTO users (first_name, last_name, email, password)
     VALUES ($1, $2, $3, $4)
     RETURNING ${USER_COLUMNS}`,
    [firstName.trim(), lastName.trim(), email.toLowerCase().trim(), password],
  );
  return result.rows[0];
}
