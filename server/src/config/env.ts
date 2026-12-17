import dotenv from "dotenv";

dotenv.config({ quiet: true });

const ENVIRONMENTS = ["development", "production"] as const;
export type Environment = (typeof ENVIRONMENTS)[number];

const requested = process.env.ENV ?? "development";
if (!ENVIRONMENTS.includes(requested as Environment)) {
  throw new Error(
    `ENV must be one of ${ENVIRONMENTS.join(", ")} (got "${requested}")`,
  );
}

export const ENV = requested as Environment;
export const isProduction = ENV === "production";

dotenv.config({ path: `.env.${ENV}`, quiet: true });
