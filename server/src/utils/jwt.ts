import "@/config/env.js";
import jwt from "jsonwebtoken";

// Reads a lifetime in whole seconds. A bad value (e.g. "604800q") would
// otherwise become NaN and only fail later inside jwt.sign, so fail at startup.

const ACCESS_TOKEN_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN
  ? Number(process.env.JWT_ACCESS_EXPIRES_IN)
  : 900;

const REFRESH_TOKEN_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN
  ? Number(process.env.JWT_REFRESH_EXPIRES_IN)
  : 604800;

const getSecret = (key: string): string => {
  const secret = process.env[key];

  if (!secret) {
    throw new Error(`${key} is not configured`);
  }

  return secret;
};

// tokenVersion ("ver") must match users.token_version, so logging out
// (which increases it) makes every earlier token invalid.
export const generateAccessToken = (
  userId: string,
  tokenVersion: number,
): string => {
  return jwt.sign(
    { tokenType: "access", ver: tokenVersion },
    getSecret("JWT_ACCESS_SECRET"),
    {
      subject: userId,
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    },
  );
};

export const generateRefreshToken = (
  userId: string,
  tokenVersion: number,
): string => {
  return jwt.sign(
    { tokenType: "refresh", ver: tokenVersion },
    getSecret("JWT_REFRESH_SECRET"),
    {
      subject: userId,
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    },
  );
};

export const getTokenExpiry = (): number => {
  return ACCESS_TOKEN_EXPIRES_IN;
};
