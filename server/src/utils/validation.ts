import type { Response } from "express";
import type { z } from "zod";
import { errorResponse } from "./apiResponse.js";

/**
 * Parses the body with a zod schema. On failure it sends a 400 with the
 * field errors and returns null.
 */
export function parseBody<T extends z.ZodType>(
  schema: T,
  body: unknown,
  res: Response,
): z.infer<T> | null {
  const result = schema.safeParse(body ?? {});

  if (!result.success) {
    const fieldErrors = Object.fromEntries(
      result.error.issues.map((issue) => [issue.path.join("."), issue.message]),
    );
    res
      .status(400)
      .json(
        errorResponse(
          result.error.issues[0]?.message ?? "Invalid request",
          "VALIDATION_ERROR",
          fieldErrors,
        ),
      );
    return null;
  }

  return result.data;
}

/** True for Postgres error 23505 "unique constraint failed". */
export const isUniqueViolation = (error: unknown): boolean =>
  typeof error === "object" && error !== null && "code" in error && error.code === "23505";

/**
 * True when a row can't be deleted because others still point at it:
 * Postgres 23503 (foreign key) or 23001 (ON DELETE RESTRICT).
 */
export const isForeignKeyViolation = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error.code === "23503" || error.code === "23001");
