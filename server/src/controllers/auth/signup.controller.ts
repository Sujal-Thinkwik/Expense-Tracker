import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { clientUrl } from "../../config/app.js";
import { sendMail } from "../../services/mail.service.js";
import { createUser, findUserByEmail } from "../../services/user.service.js";
import { errorResponse, successResponse } from "../../utils/apiResponse.js";
import { strongPasswordSchema } from "../../validators/password.schema.js";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const signupController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, password } = req.body ?? {};

    if (!firstName || !lastName || !email || !password) {
      res.status(400).json(errorResponse("firstName, lastName, email and password are required"));
      return;
    }

    if (typeof firstName !== "string" || typeof lastName !== "string") {
      res.status(400).json(errorResponse("firstName and lastName must be strings"));
      return;
    }

    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      res.status(400).json(
        errorResponse("First name and last name must be at least 2 characters long")
      );
      return;
    }

    const passwordCheck = strongPasswordSchema.safeParse(password);
    if (!passwordCheck.success) {
      const message = passwordCheck.error.issues[0]?.message ?? "Choose a stronger password";
      res.status(400).json(errorResponse(message, "VALIDATION_ERROR", { password: message }));
      return;
    }

    const normalizedEmail = normalizeEmail(email);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json(errorResponse("Please enter a valid email address"));
      return;
    }

    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      res.status(409).json(errorResponse("User with this email already exists"));
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await createUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      password: passwordHash,
    });

    // Send the welcome mail in the background: registering shouldn't wait for
    // (or fail because of) the mail server.
    sendMail(user.email, "welcome", {
      firstName: user.firstName,
      signInUrl: clientUrl("/signin"),
    }).catch((error) => {
      console.error(`[mail] Welcome mail to ${user.email} failed:`, error instanceof Error ? error.message : error);
    });

    res.status(201).json(   
      successResponse("User created successfully", {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        createdAt: user.createdAt,
      })
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    res.status(500).json(
      errorResponse("Failed to create user", "INTERNAL_SERVER_ERROR", { message })
    );
  }
}
