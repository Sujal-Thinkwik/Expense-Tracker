import { z } from "zod";

/**
 * Rules for a new password (register, create password, change password).
 * The client and server use the same rules. Signing in only checks that a
 * password was entered, so older passwords still work.
 */
export const PASSWORD_HINT = "8–64 characters, with uppercase, lowercase, a number and a symbol";

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password must be at most 64 characters")
  .regex(/[a-z]/, "Add at least one lowercase letter")
  .regex(/[A-Z]/, "Add at least one uppercase letter")
  .regex(/\d/, "Add at least one number")
  .regex(/[^A-Za-z0-9\s]/, "Add at least one symbol, e.g. ! @ # $ %")
  .regex(/^\S*$/, "Password can't contain spaces");
