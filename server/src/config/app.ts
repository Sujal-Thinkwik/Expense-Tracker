import dotenv from "dotenv";

dotenv.config();

/** The frontend's address (for links in emails), without a trailing slash. */
const CLIENT_URL = (
  process.env?.ENV === "production"
    ? (process.env?.PROD_CLIENT_URL ?? "http://localhost:8000")
    : (process.env?.CLIENT_URL ?? "http://localhost:8000")
).replace(/\/$/, "");

/** A full link to a frontend page, e.g. clientUrl("/signin"). */
export const clientUrl = (path: string) =>
  `${CLIENT_URL}${path.startsWith("/") ? path : `/${path}`}`;
