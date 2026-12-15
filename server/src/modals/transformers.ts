import type { ValueTransformer } from "typeorm";

/** Makes sure NUMERIC columns always reach the app as JS numbers. */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | number | null) =>
    value === null || value === undefined ? value : Number(value),
};
