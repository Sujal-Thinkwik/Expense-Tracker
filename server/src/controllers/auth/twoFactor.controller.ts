import type { Request, Response } from "express";
import type { UserRecord } from "@/types/index.js";
import { sendMail } from "@/services/mail.service.js";
import { findUserById } from "@/services/user.service.js";
import { errorResponse, successResponse } from "@/utils/apiResponse.js";
import {
  OTP_LENGTH,
  OTP_TTL_SECONDS,
  type OtpFailure,
  createOtpChallenge,
  replaceOtpChallenge,
  verifyOtpChallenge,
} from "@/services/otp.service.js";
import { signedInData } from "./signin.controller.js";

/** "asha.patel@gmail.com" -> "as•••••••@gmail.com", to show where the code went. */
const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}${"•".repeat(Math.max(1, name.length - 2))}@${domain}`;
};

/**
 * Emails the user a new sign-in code and answers with the challenge token the
 * client sends back with that code. The code's hash is kept in user_otps.
 */
export const sendSignInCode = async (user: UserRecord, res: Response) => {
  const { code, challengeToken, expiresIn } = await createOtpChallenge(user.id);

  try {
    await sendMail(user.email, "otp", {
      firstName: user.firstName,
      code,
      expiresInMinutes: Math.round(OTP_TTL_SECONDS / 60),
    });
  } catch (error) {
    console.error(
      `[mail] Sign-in code to ${user.email} failed:`,
      error instanceof Error ? error.message : error,
    );
    res
      .status(502)
      .json(
        errorResponse(
          "We couldn't email your sign-in code. Please try again.",
          "MAIL_FAILED",
        ),
      );
    return;
  }

  const email = maskEmail(user.email);
  res.status(200).json(
    successResponse(`We sent a ${OTP_LENGTH}-digit code to ${email}`, {
      twoFactorRequired: true,
      challengeToken,
      email,
      expiresIn,
    }),
  );
};

/** Why a challenge was refused, as a response. The client starts over on anything but WRONG_CODE. */
const FAILURES: Record<
  Exclude<OtpFailure, "WRONG_CODE">,
  { status: number; message: string }
> = {
  EXPIRED: {
    status: 401,
    message: "Your code has expired. Please sign in again.",
  },
  INVALID: {
    status: 401,
    message: "This sign-in attempt is no longer valid. Please sign in again.",
  },
  TOO_MANY_ATTEMPTS: {
    status: 429,
    message: "Too many wrong codes. Please sign in again.",
  },
};

const OTP_ERROR_CODES = {
  EXPIRED: "OTP_EXPIRED",
  INVALID: "OTP_INVALID",
  TOO_MANY_ATTEMPTS: "OTP_LOCKED",
} as const;

// POST /auth/verify-otp  { challengeToken, code }  -> same response as a normal sign-in
export const verifyOtpController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { challengeToken, code } = req.body ?? {};

  if (
    typeof code !== "string" ||
    !new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code)
  ) {
    const message = `Enter the ${OTP_LENGTH}-digit code from your email`;
    res
      .status(400)
      .json(errorResponse(message, "VALIDATION_ERROR", { code: message }));
    return;
  }

  const result = await verifyOtpChallenge(challengeToken, code);

  if (!result.ok) {
    if (result.reason === "WRONG_CODE") {
      const message = `Incorrect code. ${result.attemptsLeft} ${result.attemptsLeft === 1 ? "try" : "tries"} left.`;
      res
        .status(400)
        .json(errorResponse(message, "WRONG_CODE", { code: message }));
      return;
    }
    const failure = FAILURES[result.reason];
    res
      .status(failure.status)
      .json(errorResponse(failure.message, OTP_ERROR_CODES[result.reason]));
    return;
  }

  const user = await findUserById(result.userId);
  if (!user) {
    res.status(404).json(errorResponse("User not found", "NOT_FOUND"));
    return;
  }

  res
    .status(200)
    .json(successResponse("User signed in successfully", signedInData(user)));
};

// POST /auth/resend-otp  { challengeToken }  -> the old code stops working, a new one is emailed
export const resendOtpController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const result = await replaceOtpChallenge(req.body?.challengeToken);

  if (!result.ok) {
    const reason = result.reason === "WRONG_CODE" ? "INVALID" : result.reason;
    const failure = FAILURES[reason];
    res
      .status(failure.status)
      .json(errorResponse(failure.message, OTP_ERROR_CODES[reason]));
    return;
  }

  const user = await findUserById(result.userId);
  if (!user) {
    res.status(404).json(errorResponse("User not found", "NOT_FOUND"));
    return;
  }

  await sendSignInCode(user, res);
};
