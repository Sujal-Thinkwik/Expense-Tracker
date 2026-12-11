import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { getUserId } from "../../middleware/auth.middleware.js";
import type { UserRecord } from "../../models/user.model.js";
import {
  createPassword,
  findUserById,
  incrementTokenVersion,
  setTwoFactor,
  updatePassword,
  updateUserName,
} from "../../services/user.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { generateAccessToken, generateRefreshToken, getTokenExpiry } from "../../utils/jwt.js";
import { parseBody } from "../../utils/validation.js";
import {
  changePasswordSchema,
  createPasswordSchema,
  profileSchema,
  twoFactorSchema,
} from "../../validators/user.schema.js";

/** The user as the API returns it (never the password hash). */
const toPublicUser = (user: UserRecord) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  isFirstTime: user.isFirstTime,
  twoFactorEnabled: user.twoFactorEnabled,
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

// POST /users/me/create-password  -> first sign-in only: set the password, clear the flag
export const createPasswordController = async (req: Request, res: Response) => {
  const data = parseBody(createPasswordSchema, req.body, res);
  if (!data) return;

  const user = await findUserById(getUserId(res));
  if (!user) {
    res.status(404).json(errorResponse("User not found", "NOT_FOUND"));
    return;
  }
  // Only once; after that, passwords are changed in Settings (which asks for the current one).
  if (!user.isFirstTime) {
    res
      .status(409)
      .json(errorResponse("Your password is already created. Change it in Settings.", "ALREADY_CREATED"));
    return;
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const updated = await createPassword(user.id, passwordHash);
  res.json(successResponse("Password created", toPublicUser(updated)));
};

// PUT /users/me/two-factor  { enabled }  -> turn two-factor sign-in on or off
export const twoFactorController = async (req: Request, res: Response) => {
  const data = parseBody(twoFactorSchema, req.body, res);
  if (!data) return;

  const user = await setTwoFactor(getUserId(res), data.enabled);
  res.json(
    successResponse(
      data.enabled ? "Two-factor sign-in turned on" : "Two-factor sign-in turned off",
      toPublicUser(user),
    ),
  );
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
