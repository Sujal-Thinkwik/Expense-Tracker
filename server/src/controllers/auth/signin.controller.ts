import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { findUserByEmail } from "../../services/user.service.js";
import {
  generateAccessToken,
  generateRefreshToken,
  getTokenExpiry,
} from "../../utils/jwt.js";

import { errorResponse, successResponse } from "../../utils/apiResponse.js";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const signinController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      res.status(400).json(errorResponse("Email and password are required"));
      return;
    }

    const normalizedEmail = normalizeEmail(email);

    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
      res.status(404).json(errorResponse("User not found"));
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json(errorResponse("Invalid credentials"));
      return;
    }

    const accessToken = generateAccessToken(String(user.id), user.tokenVersion);
    const refreshToken = generateRefreshToken(String(user.id), user.tokenVersion);
    const tokenExpiry = getTokenExpiry();

    res.status(200).json(
      successResponse("User signed in successfully", {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          // True on the first sign-in after registering: the app asks them to create a password.
          isFirstTime: user.isFirstTime,
          createdAt: user.createdAt,
        },
        token: {
          accessToken,
          refreshToken,
          tokenExpiry,
        },
      }),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    res.status(500).json(
      errorResponse("Failed to sign in user", "INTERNAL_SERVER_ERROR", {
        message,
      }),
    );
  }
};
