import crypto from "node:crypto";
import jwt from "jsonwebtoken";

/**
 * Two-factor sign-in codes, without storing them in the database.
 *
 * On sign-in a random 6-digit code is emailed to the user. The client gets a
 * short-lived signed "challenge token" holding only a keyed hash of that code,
 * never the code itself. To finish signing in it sends the token back with the
 * code it received by email; the server hashes the code again and compares.
 * Once the token expires the code is useless, so nothing needs deleting.
 *
 * The only thing kept is in memory: wrong-code counts and used challenges,
 * each dropped when its challenge expires.
 */

export const OTP_LENGTH = 6;
/** How long a code works, in seconds (default 5 minutes). */
export const OTP_TTL_SECONDS = Number(process.env.OTP_EXPIRES_IN ?? 300);
/** Wrong codes allowed per challenge before the user must sign in again. */
const MAX_ATTEMPTS = 5;

/** Its own key (derived from the JWT secret), so a challenge token never works as an access token. */
const signingKey = () => {
  const secret = process.env.OTP_SECRET ?? process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error("JWT_ACCESS_SECRET is not configured");
  return crypto.createHmac("sha256", secret).update("otp-challenge").digest("hex");
};

/** Keyed hash of the code, tied to this user and this challenge. */
const hashCode = (userId: string, challengeId: string, code: string) =>
  crypto.createHmac("sha256", signingKey()).update(`${userId}:${challengeId}:${code}`).digest("hex");

/** Wrong tries per challenge id, or "used" once it signed someone in or was replaced by a resend. */
const spent = new Map<string, number | "used">();

/** Remembers a challenge's state until the challenge expires, then forgets it. */
const remember = (challengeId: string, count: number | "used", expiresAt: number) => {
  if (!spent.has(challengeId)) {
    setTimeout(() => spent.delete(challengeId), Math.max(0, expiresAt * 1000 - Date.now())).unref();
  }
  spent.set(challengeId, count);
};

/** A new random code for the user, and the challenge token that can check it. */
export const createOtpChallenge = (userId: string) => {
  const code = crypto.randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, "0");
  const challengeId = crypto.randomUUID();
  const challengeToken = jwt.sign(
    { tokenType: "otp", hash: hashCode(userId, challengeId, code) },
    signingKey(),
    { subject: userId, jwtid: challengeId, expiresIn: OTP_TTL_SECONDS },
  );
  return { code, challengeToken, expiresIn: OTP_TTL_SECONDS };
};

export type OtpFailure = "EXPIRED" | "INVALID" | "WRONG_CODE" | "TOO_MANY_ATTEMPTS";

type Challenge = { userId: string; challengeId: string; hash: string; expiresAt: number };

/** Reads a challenge token; fails if it is forged, expired, or already used up. */
const readChallenge = (token: unknown): Challenge | OtpFailure => {
  if (typeof token !== "string" || !token) return "INVALID";
  try {
    const payload = jwt.verify(token, signingKey());
    if (typeof payload === "string" || payload.tokenType !== "otp" || !payload.sub || !payload.jti) {
      return "INVALID";
    }
    const state = spent.get(payload.jti) ?? 0;
    if (state === "used") return "INVALID";
    if (state >= MAX_ATTEMPTS) return "TOO_MANY_ATTEMPTS";
    return {
      userId: payload.sub,
      challengeId: payload.jti,
      hash: String(payload.hash),
      expiresAt: payload.exp ?? 0,
    };
  } catch (error) {
    return error instanceof jwt.TokenExpiredError ? "EXPIRED" : "INVALID";
  }
};

/**
 * Checks the code against the challenge. On success the challenge is used up,
 * so the same token and code can't sign in twice.
 */
export const verifyOtpChallenge = (
  token: unknown,
  code: unknown,
): { ok: true; userId: string } | { ok: false; reason: OtpFailure; attemptsLeft?: number } => {
  const challenge = readChallenge(token);
  if (typeof challenge === "string") return { ok: false, reason: challenge };

  const given = Buffer.from(hashCode(challenge.userId, challenge.challengeId, String(code ?? "")));
  const expected = Buffer.from(challenge.hash);
  const matches = given.length === expected.length && crypto.timingSafeEqual(given, expected);

  if (matches) {
    remember(challenge.challengeId, "used", challenge.expiresAt);
    return { ok: true, userId: challenge.userId };
  }

  // readChallenge already refused "used" challenges, so this is a number.
  const failures = Number(spent.get(challenge.challengeId) ?? 0) + 1;
  remember(challenge.challengeId, failures, challenge.expiresAt);
  return failures >= MAX_ATTEMPTS
    ? { ok: false, reason: "TOO_MANY_ATTEMPTS" }
    : { ok: false, reason: "WRONG_CODE", attemptsLeft: MAX_ATTEMPTS - failures };
};

/** For "resend code": ends a still-valid challenge and returns its user, so a new one can be made. */
export const replaceOtpChallenge = (token: unknown): { ok: true; userId: string } | { ok: false; reason: OtpFailure } => {
  const challenge = readChallenge(token);
  if (typeof challenge === "string") return { ok: false, reason: challenge };
  remember(challenge.challengeId, "used", challenge.expiresAt);
  return { ok: true, userId: challenge.userId };
};
