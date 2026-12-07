import { prisma } from "../config/database.js";
import type { CreateUserInput, UserRecord } from "../models/user.model.js";

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  });
}

export async function createUser({
  firstName,
  lastName,
  email,
  password,
}: CreateUserInput): Promise<UserRecord> {
  return prisma.user.create({
    data: {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password,
    },
  });
}
