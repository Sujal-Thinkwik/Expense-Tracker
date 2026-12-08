export type UserRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  tokenVersion: number;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type CreateUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

/** Columns of "users", renamed to camelCase. */
export const USER_COLUMNS = `
  id,
  first_name AS "firstName",
  last_name  AS "lastName",
  email,
  password,
  token_version AS "tokenVersion",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;
