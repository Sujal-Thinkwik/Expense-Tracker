import crypto from "node:crypto";
import { z } from "zod";

import { AppDataSource } from "@/config/data-source.js";
import { UserOtp } from "@/modals/index.js";

export const OTP_LENGTH = 6;

/** How long a code works, in seconds (default 5 minutes). */
export const OTP_TTL_SECONDS = Number(process.env.OTP_EXPIRES_IN ?? 300);

/** Wrong codes allowed per code before the user must sign in again. */
const MAX_ATTEMPTS = 5;

const otps = () => AppDataSource.getRepository(UserOtp);

/** Key for hashing codes (derived from the JWT secret unless OTP_SECRET is set). */
const hashKey = () => {
  const secret = process.env.OTP_SECRET ?? process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error("JWT_ACCESS_SECRET is not configured");
  return crypto.createHmac("sha256", secret).update("otp-challenge").digest("hex");
};

/** Keyed hash of the code, tied to this user and this code's row. */
const hashCode = (userId: string, otpId: string, code: string) =>
  crypto.createHmac("sha256", hashKey()).update(`${userId}:${otpId}:${code}`).digest("hex");

const sameHash = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

/**
 * A new random code for the user. It replaces any code they already had, so
 * only the latest one works. challengeToken is the row's id, for the client
 * to send back with the code.
 */
export const createOtpChallenge = async (userId: string) => {
  const code = crypto.randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, "0");
  const id = crypto.randomUUID();

  // One row per user: insert, or overwrite the existing row (new id, so an
  // older challengeToken stops matching).
  await otps().upsert(
    {
      id,
      userId,
      codeHash: hashCode(userId, id, code),
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_TTL_SECONDS * 1000),
      createdAt: new Date(),
    },
    { conflictPaths: ["userId"] },
  );

  return { code, challengeToken: id, expiresIn: OTP_TTL_SECONDS };
};

export type OtpFailure = "EXPIRED" | "INVALID" | "WRONG_CODE" | "TOO_MANY_ATTEMPTS";

/** Why a stored code can't be used any more, or null if it still can. */
const unusable = (otp: UserOtp | null): Exclude<OtpFailure, "WRONG_CODE"> | null => {
  if (!otp) return "INVALID";
  if (otp.expiresAt.getTime() <= Date.now()) return "EXPIRED";
  if (otp.attempts >= MAX_ATTEMPTS) return "TOO_MANY_ATTEMPTS";
  return null;
};

/** Not a UUID: can't match any row (and Postgres would throw on it). */
const isChallengeToken = (token: unknown): token is string =>
  typeof token === "string" && z.uuid().safeParse(token).success;

/**
 * Checks the code against the user's stored one. On success the row is
 * deleted, so the same token and code can't sign in twice. The row is locked
 * while checking, so parallel guesses can't get past the attempt limit.
 */
export const verifyOtpChallenge = async (
  token: unknown,
  code: unknown,
): Promise<{ ok: true; userId: string } | { ok: false; reason: OtpFailure; attemptsLeft?: number }> => {
  if (!isChallengeToken(token)) return { ok: false, reason: "INVALID" };

  return AppDataSource.transaction(async (manager) => {
    const repo = manager.getRepository(UserOtp);
    const otp = await repo.findOne({ where: { id: token }, lock: { mode: "pessimistic_write" } });

    const failure = unusable(otp);
    if (failure || !otp) return { ok: false as const, reason: failure ?? "INVALID" };

    if (sameHash(hashCode(otp.userId, otp.id, String(code ?? "")), otp.codeHash)) {
      await repo.delete(otp.id);
      return { ok: true as const, userId: otp.userId };
    }

    const attempts = otp.attempts + 1;
    await repo.update(otp.id, { attempts });
    return attempts >= MAX_ATTEMPTS
      ? { ok: false as const, reason: "TOO_MANY_ATTEMPTS" as const }
      : { ok: false as const, reason: "WRONG_CODE" as const, attemptsLeft: MAX_ATTEMPTS - attempts };
  });
};

/**
 * For "resend code": checks the current challenge is still usable and returns
 * its user. createOtpChallenge then replaces it with a new code.
 */
export const replaceOtpChallenge = async (
  token: unknown,
): Promise<{ ok: true; userId: string } | { ok: false; reason: OtpFailure }> => {
  if (!isChallengeToken(token)) return { ok: false, reason: "INVALID" };

  const otp = await otps().findOneBy({ id: token });
  const failure = unusable(otp);
  if (failure || !otp) return { ok: false, reason: failure ?? "INVALID" };
  return { ok: true, userId: otp.userId };
};
