import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { findUserByEmail, findUserById, resetUserPassword } from "@/services/user.service.js";
import { sendMail } from "@/services/mail.service.js";
import { errorResponse, successResponse } from "@/utils/apiResponse.js";
import { parseBody } from "@/utils/validation.js";
import {
  consumePasswordResetToken,
  createPasswordResetToken,
  PASSWORD_RESET_TTL_SECONDS,
  verifyPasswordResetToken,
} from "@/utils/passwordReset.js";
import { forgotPasswordSchema, resetPasswordSchema } from "@/validators/user.schema.js";

const genericForgotMessage = "If an account exists for that email, we sent password reset instructions.";

export const forgotPasswordController = async (req: Request, res: Response): Promise<void> => {
  const data = parseBody(forgotPasswordSchema, req.body, res);
  if (!data) return;

  try {
    const user = await findUserByEmail(data.email);
    if (user) {
      const { token } = createPasswordResetToken(String(user.id));
      const clientUrl = (process.env.CLIENT_URL ?? "http://localhost:8000").replace(/\/$/, "");
      const resetUrl = `${clientUrl}/reset-password?token=${encodeURIComponent(token)}`;
      await sendMail(user.email, "passwordReset", {
        firstName: user.firstName,
        resetUrl,
        expiresInMinutes: PASSWORD_RESET_TTL_SECONDS / 60,
      });
    }

    res.json(successResponse(genericForgotMessage, null));
  } catch (error) {
    console.error("[password reset] Could not create reset email", error);
    res.status(500).json(errorResponse("Could not process the password reset request", "INTERNAL_SERVER_ERROR"));
  }
};

export const resetPasswordController = async (req: Request, res: Response): Promise<void> => {
  const data = parseBody(resetPasswordSchema, req.body, res);
  if (!data) return;

  const verified = verifyPasswordResetToken(data.token);
  if (!verified.ok) {
    const message = verified.reason === "EXPIRED" ? "This password reset link has expired" : "This password reset link is invalid or has already been used";
    res.status(400).json(errorResponse(message, "RESET_TOKEN_INVALID"));
    return;
  }

  try {
    const user = await findUserById(verified.userId);
    if (!user) {
      res.status(400).json(errorResponse("This password reset link is invalid", "RESET_TOKEN_INVALID"));
      return;
    }

    const passwordHash = await bcrypt.hash(data.password, 10); //what is password hash with salt?
    await resetUserPassword(user.id, passwordHash);
    consumePasswordResetToken(verified.jti);

    res.json(successResponse("Password reset successfully. You can now sign in with your new password.", null));
  } catch (error) {
    console.error("[password reset] Could not reset password", error);
    res.status(500).json(errorResponse("Could not reset the password", "INTERNAL_SERVER_ERROR"));
  }
};
