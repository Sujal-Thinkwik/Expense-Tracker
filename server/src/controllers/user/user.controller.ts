import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import type { UserRecord } from "../../models/user.model.js";
import {
  findUserById,
  incrementTokenVersion,
  updatePassword,
  updateUserName,
} from "../../services/user.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { generateAccessToken, generateRefreshToken, getTokenExpiry } from "../../utils/jwt.js";
import { parseBody } from "../../utils/validation.js";
import { changePasswordSchema, profileSchema } from "../../validators/user.schema.js";

/** The user as the API returns it (never the password hash). */
const toPublicUser = (user: UserRecord) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  createdAt: user.createdAt,
});

// GET /users/me
export const getProfileController = async (_req: Request, res: Response) => {
  const user = await findUserById(getUserId(res));
  if (!user) {
    res.status(404).json(errorResponse("User not found", "NOT_FOUND"));
    return;
  }
  res.json(successResponse("Profile fetched", toPublicUser(user)));
};

// PUT /users/me  -> change first and last name
export const updateProfileController = async (req: Request, res: Response) => {
  const data = parseBody(profileSchema, req.body, res);
  if (!data) return;

  const user = await updateUserName(getUserId(res), data.firstName, data.lastName);
  res.json(successResponse("Profile updated", toPublicUser(user)));
};

// PUT /users/me/password
export const changePasswordController = async (req: Request, res: Response) => {
  const data = parseBody(changePasswordSchema, req.body, res);
  if (!data) return;

  const user = await findUserById(getUserId(res));
  if (!user) {
    res.status(404).json(errorResponse("User not found", "NOT_FOUND"));
    return;
  }

  const isMatch = await bcrypt.compare(data.currentPassword, user.password);
  if (!isMatch) {
    const message = "Current password is incorrect";
    res.status(400).json(errorResponse(message, "VALIDATION_ERROR", { currentPassword: message }));
    return;
  }

  const passwordHash = await bcrypt.hash(data.newPassword, 10);
  const tokenVersion = await updatePassword(user.id, passwordHash);

  // Other devices are now signed out; give this one new tokens so it stays signed in.
  res.json(successResponse("Password changed", { token: newTokens(user.id, tokenVersion) }));
};

// POST /users/me/sign-out-others  -> end every session except this one
export const signOutOthersController = async (_req: Request, res: Response) => {
  const userId = getUserId(res);
  // Old tokens on every device stop working...
  const tokenVersion = await incrementTokenVersion(userId);
  // ...and this device gets new ones, so it stays signed in.
  res.json(
    successResponse("Signed out of all other devices", { token: newTokens(userId, tokenVersion) }),
  );
};

/** A fresh access + refresh token pair for the given token version. */
const newTokens = (userId: string, tokenVersion: number) => ({
  accessToken: generateAccessToken(userId, tokenVersion),
  refreshToken: generateRefreshToken(userId, tokenVersion),
  tokenExpiry: getTokenExpiry(),
});
