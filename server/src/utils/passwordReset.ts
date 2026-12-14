import crypto from "node:crypto";
import jwt from "jsonwebtoken";

export const PASSWORD_RESET_TTL_SECONDS = 15 * 60;

const signingKey = () => {
  const secret = process.env.PASSWORD_RESET_SECRET ?? process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error("PASSWORD_RESET_SECRET or JWT_ACCESS_SECRET is required");
  return crypto.createHmac("sha256", secret).update("password-reset").digest("hex");
};

const spent = new Set<string>();

export const createPasswordResetToken = (userId: string) => {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    { tokenType: "password-reset" },
    signingKey(),
    { subject: userId, jwtid: jti, expiresIn: PASSWORD_RESET_TTL_SECONDS },
  );
  const expiresAt = Math.floor(Date.now() / 1000) + PASSWORD_RESET_TTL_SECONDS;
  const rememberExpiry = setTimeout(() => spent.delete(jti), PASSWORD_RESET_TTL_SECONDS * 1000);
  rememberExpiry.unref?.();
  return { token, expiresIn: PASSWORD_RESET_TTL_SECONDS, jti, expiresAt };
};

export type PasswordResetTokenResult =
  | { ok: true; userId: string; jti: string }
  | { ok: false; reason: "INVALID" | "EXPIRED" | "USED" };

export const verifyPasswordResetToken = (token: unknown): PasswordResetTokenResult => {
  if (typeof token !== "string" || !token) return { ok: false, reason: "INVALID" };
  try {
    const payload = jwt.verify(token, signingKey());
    if (typeof payload === "string" || payload.tokenType !== "password-reset" || !payload.sub || !payload.jti) {
      return { ok: false, reason: "INVALID" };
    }
    if (spent.has(payload.jti)) return { ok: false, reason: "USED" };
    return { ok: true, userId: payload.sub, jti: payload.jti };
  } catch (error) {
    return { ok: false, reason: error instanceof jwt.TokenExpiredError ? "EXPIRED" : "INVALID" };
  }
};

export const consumePasswordResetToken = (jti: string) => spent.add(jti);
