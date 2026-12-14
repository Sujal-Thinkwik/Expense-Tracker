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
    `INSERT INTO users (first_name, last_name, email, password, is_first_time)
     VALUES ($1, $2, $3, $4, TRUE)
     RETURNING ${USER_COLUMNS}`,
    [firstName.trim(), lastName.trim(), email.toLowerCase().trim(), password],
  );
  return result.rows[0];
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const result = await query<UserRecord>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function updateUserName(
  id: string,
  firstName: string,
  lastName: string,
): Promise<UserRecord> {
  const result = await query<UserRecord>(
    `UPDATE users SET first_name = $2, last_name = $3, updated_at = NOW()
     WHERE id = $1
     RETURNING ${USER_COLUMNS}`,
    [id, firstName, lastName],
  );
  return result.rows[0];
}

/**
 * Saves a new password hash and ends every other session (by bumping the token
 * version). Returns the new token version, for issuing this device fresh tokens.
 */
export async function updatePassword(id: string, passwordHash: string): Promise<number> {
  const result = await query<{ tokenVersion: number }>(
    `UPDATE users SET password = $2, token_version = token_version + 1, updated_at = NOW()
     WHERE id = $1
     RETURNING token_version AS "tokenVersion"`,
    [id, passwordHash],
  );
  return result.rows[0].tokenVersion;
}

/** First sign-in: saves the password they create and clears the first-time flag. */
export async function createPassword(id: string, passwordHash: string): Promise<UserRecord> {
  const result = await query<UserRecord>(
    `UPDATE users SET password = $2, is_first_time = FALSE, updated_at = NOW()
     WHERE id = $1
     RETURNING ${USER_COLUMNS}`,
    [id, passwordHash],
  );
  return result.rows[0];
}

/** Turns two-factor sign-in on or off. */
export async function setTwoFactor(id: string, enabled: boolean): Promise<UserRecord> {
  const result = await query<UserRecord>(
    `UPDATE users SET two_factor_enabled = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING ${USER_COLUMNS}`,
    [id, enabled],
  );
  return result.rows[0];
}

/** Current token version, or null if the user no longer exists. */
export async function getTokenVersion(userId: string): Promise<number | null> {
  const result = await query<{ tokenVersion: number }>(
    `SELECT token_version AS "tokenVersion" FROM users WHERE id = $1`,
    [userId],
  );
  return result.rows[0]?.tokenVersion ?? null;
}

/**
 * Logs the user out everywhere by invalidating all their current tokens.
 * Returns the new token version.
 */
export async function incrementTokenVersion(userId: string): Promise<number> {
  const result = await query<{ tokenVersion: number }>(
    `UPDATE users SET token_version = token_version + 1, updated_at = NOW()
     WHERE id = $1
     RETURNING token_version AS "tokenVersion"`,
    [userId],
  );
  return result.rows[0]?.tokenVersion ?? 0;
}

export async function resetUserPassword(id: string, passwordHash: string): Promise<number> {
  const result = await query<{ tokenVersion: number }>(
    `UPDATE users
     SET password = $2, is_first_time = FALSE, token_version = token_version + 1, updated_at = NOW()
     WHERE id = $1
     RETURNING token_version AS "tokenVersion"`,
    [id, passwordHash],
  );
  return result.rows[0]?.tokenVersion ?? 0;
}
