import type { User } from "../generated/prisma/client.js";

export type UserRecord = User;

export type CreateUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};
