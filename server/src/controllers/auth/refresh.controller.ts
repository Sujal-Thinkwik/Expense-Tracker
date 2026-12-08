import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { getTokenVersion } from "../../services/user.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import {
  generateAccessToken,
  generateRefreshToken,
  getTokenExpiry,
} from "../../utils/jwt.js";
import { parseBody } from "../../utils/validation.js";

const refreshSchema = z.object({
  refreshToken: z.string().min(1, "refreshToken is required"),
});

const sessionEnded = (res: Response, message = "Session ended, please sign in again") =>
  res.status(401).json(errorResponse(message, "REFRESH_FAILED"));

// POST /auth/refresh — swaps a valid refresh token for a new pair of tokens.
export const refreshController = async (req: Request, res: Response): Promise<void> => {
  const body = parseBody(refreshSchema, req.body, res);
  if (!body) return;

  let payload: jwt.JwtPayload;
  try {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) throw new Error("JWT_REFRESH_SECRET is not configured");

    const decoded = jwt.verify(body.refreshToken, secret);
    if (typeof decoded === "string" || decoded.tokenType !== "refresh" || !decoded.sub) {
      throw new Error("Invalid token");
    }
    payload = decoded;
  } catch (error) {
    sessionEnded(
      res,
      error instanceof jwt.TokenExpiredError
        ? "Session expired, please sign in again"
        : "Invalid session, please sign in again",
    );
    return;
  }

  // Refresh tokens from before the user's last logout are no longer valid.
  const userId = payload.sub!;
  const currentVersion = await getTokenVersion(userId);
  if (currentVersion === null || (payload.ver ?? 0) !== currentVersion) {
    sessionEnded(res, "You have been logged out, please sign in again");
    return;
  }

  res.json(
    successResponse("Session refreshed", {
      token: {
        accessToken: generateAccessToken(userId, currentVersion),
        refreshToken: generateRefreshToken(userId, currentVersion),
        tokenExpiry: getTokenExpiry(),
      },
    }),
  );
};
