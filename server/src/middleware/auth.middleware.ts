import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getTokenVersion } from "../services/user.service.js";
import { errorResponse } from "../utils/apiResponse.js";

/**
 * Requires a valid access token in the Authorization header
 * ("Bearer <token>") and stores the user's id in res.locals.userId.
 * Tokens from before the user's last logout are rejected.
 */
export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401).json(errorResponse("Authentication required", "UNAUTHORIZED"));
    return;
  }

  let payload: jwt.JwtPayload;

  try {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) throw new Error("JWT_ACCESS_SECRET is not configured");

    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string" || decoded.tokenType !== "access" || !decoded.sub) {
      throw new Error("Invalid token");
    }
    payload = decoded;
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
    return;
  }
  // Tokens issued before "ver" existed count as version 0.
  const currentVersion = await getTokenVersion(payload.sub!);
  
  if (currentVersion === null || (payload.ver ?? 0) !== currentVersion) {
    res
      .status(401)
      .json(errorResponse("You have been logged out, please sign in again", "SESSION_ENDED"));
    return;
  }

  res.locals.userId = payload.sub;
  next();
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
