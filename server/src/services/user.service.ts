import { AppDataSource } from "../config/data-source.js";
import { User } from "../entities/user.entity.js";
import type { CreateUserInput, UserRecord } from "../types/index.js";

const users = () => AppDataSource.getRepository(User);

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  return users().findOneBy({ email: email.toLowerCase().trim() });
}

export async function createUser({
  firstName,
  lastName,
  email,
  password,
}: CreateUserInput): Promise<UserRecord> {
  // save() reads back the id, defaults and timestamps the database filled in.
  // The users_create_default_categories trigger adds the starter categories.
  return users().save(
    users().create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password,
      isFirstTime: true,
    }),
  );
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  return users().findOneBy({ id });
}

/** Updates the given fields (updated_at is set automatically) and returns the fresh row. */
async function updateUser(id: string, changes: Partial<User>): Promise<UserRecord> {
  await users().update(id, changes);
  return users().findOneByOrFail({ id });
}

/**
 * Updates the given fields and bumps token_version in the same statement, which
 * ends every existing session. Returns the new token version (0 if no such user).
 */
async function updateUserAndBumpTokenVersion(
  id: string,
  changes: Partial<User> = {},
): Promise<number> {
  const result = await users()
    .createQueryBuilder()
    .update(User)
    .set({ ...changes, tokenVersion: () => "token_version + 1" })
    .where("id = :id", { id })
    .returning("token_version")
    .execute();
  return (result.raw as { token_version: number }[])[0]?.token_version ?? 0;
}

export async function updateUserName(
  id: string,
  firstName: string,
  lastName: string,
): Promise<UserRecord> {
  return updateUser(id, { firstName, lastName });
}

/**
 * Saves a new password hash and ends every other session (by bumping the token
 * version). Returns the new token version, for issuing this device fresh tokens.
 */
export async function updatePassword(id: string, passwordHash: string): Promise<number> {
  return updateUserAndBumpTokenVersion(id, { password: passwordHash });
}

/** First sign-in: saves the password they create and clears the first-time flag. */
export async function createPassword(id: string, passwordHash: string): Promise<UserRecord> {
  return updateUser(id, { password: passwordHash, isFirstTime: false });
}

/** Turns two-factor sign-in on or off. */
export async function setTwoFactor(id: string, enabled: boolean): Promise<UserRecord> {
  return updateUser(id, { twoFactorEnabled: enabled });
}

/** Current token version, or null if the user no longer exists. */
export async function getTokenVersion(userId: string): Promise<number | null> {
  const user = await users().findOne({ select: { tokenVersion: true }, where: { id: userId } });
  return user?.tokenVersion ?? null;
}

/**
 * Logs the user out everywhere by invalidating all their current tokens.
 * Returns the new token version.
 */
export async function incrementTokenVersion(userId: string): Promise<number> {
  return updateUserAndBumpTokenVersion(userId);
}

export async function resetUserPassword(id: string, passwordHash: string): Promise<number> {
  return updateUserAndBumpTokenVersion(id, { password: passwordHash, isFirstTime: false });
}
