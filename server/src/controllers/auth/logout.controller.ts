import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import { incrementTokenVersion } from "../../services/user.service.js";
import { successResponse } from "../../utils/apiResponse.js";

// POST /auth/logout — invalidates every token the user currently holds.
export const logoutController = async (_req: Request, res: Response): Promise<void> => {
  await incrementTokenVersion(getUserId(res));
  res.json(successResponse("Logged out successfully", null));
};
