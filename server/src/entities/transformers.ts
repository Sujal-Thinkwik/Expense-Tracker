import type { ValueTransformer } from "typeorm";

/** Postgres returns NUMERIC as a string; this turns it into a JS number. */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) =>
    value === null || value === undefined ? value : parseFloat(value),
};
