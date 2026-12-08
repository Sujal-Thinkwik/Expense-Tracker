export type TransactionType = "CREDIT" | "DEBIT";

export type CategoryRecord = {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/** Columns of "categories" (alias c), renamed to camelCase. */
export const CATEGORY_COLUMNS = `
  c.id,
  c.name,
  c.type,
  c.color,
  c.description,
  c.created_at AS "createdAt",
  c.updated_at AS "updatedAt"
`;
