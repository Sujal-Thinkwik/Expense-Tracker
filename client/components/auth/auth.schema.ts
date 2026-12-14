import { z } from "zod";
import { strongPasswordSchema } from "./password.schema";

export const signInSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),

  // Not the strength rules: accounts made before them must still sign in.
  password: z.string().min(1, "Password is required"),
});

export const signUpSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: strongPasswordSchema,
});

/** First sign-in: the password the user creates, typed twice. */
export const createPasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignInFormValues = z.infer<typeof signInSchema>;
export type SignUpFormValues = z.infer<typeof signUpSchema>;
export type CreatePasswordFormValues = z.infer<typeof createPasswordSchema>;
export type FormValues = SignInFormValues | SignUpFormValues;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const SIGN_IN_INITIAL_VALUES: SignInFormValues = {
  email: "",
  password: "",
};

export const SIGN_UP_INITIAL_VALUES: SignUpFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};
