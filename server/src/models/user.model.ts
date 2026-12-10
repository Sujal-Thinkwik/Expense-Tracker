export type UserRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  tokenVersion: number;
  /** True after sign-up until the user creates their password on first sign-in. */
  isFirstTime: boolean;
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
  is_first_time AS "isFirstTime",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;
