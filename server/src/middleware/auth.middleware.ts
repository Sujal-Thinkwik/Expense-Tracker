import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { errorResponse } from "../utils/apiResponse.js";

/**
 * Requires a valid access token in the Authorization header
 * ("Bearer <token>") and stores the user's id in res.locals.userId.
 */
export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401).json(errorResponse("Authentication required", "UNAUTHORIZED"));
    return;
  }

  try {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) throw new Error("JWT_ACCESS_SECRET is not configured");

    const payload = jwt.verify(token, secret);

    if (
      typeof payload === "string" ||
      payload.tokenType !== "access" ||
      !payload.sub
    ) {
      throw new Error("Invalid token");
    }

    res.locals.userId = payload.sub;
    next();
  } catch (error) {
    const expired = error instanceof jwt.TokenExpiredError;
    res
      .status(401)
      .json(
        errorResponse(
          expired ? "Session expired, please sign in again" : "Invalid token",
          expired ? "TOKEN_EXPIRED" : "UNAUTHORIZED",
        ),
      );
  }
};

/** The signed-in user's id, set by requireAuth. */
export const getUserId = (res: Response): string => res.locals.userId as string;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** router.param handler: anything that isn't a UUID can't exist, so 404. */
export const validateIdParam = (
  _req: Request,
  res: Response,
  next: NextFunction,
  id: string,
): void => {
  if (!UUID_PATTERN.test(id)) {
    res.status(404).json(errorResponse("Not found", "NOT_FOUND"));
    return;
  }
  next();
};
