import { z } from "zod";
import { categorySchema } from "@/validators/category.schema.js";
import { transactionPatchSchema, transactionSchema } from "@/validators/transaction.schema.js";
import { changePasswordSchema, createPasswordSchema, profileSchema, twoFactorSchema } from "@/validators/user.schema.js";
import { createBudgetSchema, updateBudgetSchema } from "@/validators/budget.schema.js";

/** zod schema -> OpenAPI schema (drops the $schema key and long regexes). */
const fromZod = (schema: z.ZodType, example: Record<string, unknown>) => {
  const json = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as {
    $schema?: string;
    properties?: Record<string, { format?: string; pattern?: string }>;
  };
  delete json.$schema;
  // "format: uuid/date" already says it; the generated regex is just noise.
  for (const property of Object.values(json.properties ?? {})) {
    if (property.format) delete property.pattern;
  }
  return { ...json, example };
};

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });

/** The { success, message, data } envelope every success response uses. */
const ok = (description: string, data: object) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", const: true },
          message: { type: "string" },
          data,
        },
      },
    },
  },
});

/** An error response, with an example of the body. */
const fail = (description: string, message: string, error?: string, details?: object) => ({
  description,
  content: {
    "application/json": {
      schema: ref("Error"),
      example: { success: false, message, ...(error ? { error } : {}), ...(details ? { details } : {}) },
    },
  },
});

const jsonBody = (schemaName: string) => ({
  required: true,
  content: { "application/json": { schema: ref(schemaName) } },
});

const idParam = {
  name: "id",
  in: "path",
  required: true,
  description: "UUID of the item. Anything that isn't a UUID returns 404.",
  schema: { type: "string", format: "uuid" },
};

// Responses shared by every protected route.
const authErrors = {
  401: fail(
    "Missing, invalid or expired access token, or the user has logged out. " +
      "On `TOKEN_EXPIRED`, call `POST /auth/refresh` and retry.",
    "Session expired, please sign in again",
    "TOKEN_EXPIRED",
  ),
  429: fail("Too many requests (100 per 15 minutes per IP).", "Too many requests from this IP, please try again later.", "TOO_MANY_REQUESTS"),
  500: fail("Unexpected server error.", "Something went wrong", "INTERNAL_SERVER_ERROR"),
};

const validationError = fail(
  "The body failed validation; `details` lists each field's problem.",
  "Name must be at least 2 characters",
  "VALIDATION_ERROR",
  { name: "Name must be at least 2 characters" },
);

export const buildOpenApiSpec = (serverUrl: string) => ({
  openapi: "3.1.0",
  info: {
    title: "Expense Tracker API",
    version: "1.0.0",
    description:
      "REST API for the Expense Tracker app.\n\n" +
      "**How to try protected routes:**\n" +
      "1. `POST /auth/signin` with your email and password.\n" +
      "2. Copy `data.token.accessToken` from the response.\n" +
      "3. Click **Authorize** (top right), paste the token, and click Authorize.\n\n" +
      "Access tokens last 15 minutes; refresh tokens last 7 days.",
  },
  servers: [{ url: serverUrl }],
  tags: [
    { name: "Auth", description: "Sign up, sign in, refresh and logout" },
    { name: "Dashboard", description: "Everything the dashboard shows, in one call" },
    { name: "Transactions", description: "Money in (credit) and out (debit)" },
    { name: "Budgets", description: "Monthly spending limits per debit category" },
    { name: "Categories", description: "Credit and debit categories" },
    { name: "Settings", description: "Your profile and password" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "The `accessToken` from `POST /auth/signin` or `POST /auth/refresh`.",
      },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["success", "message"],
        properties: {
          success: { type: "boolean", const: false },
          message: { type: "string", description: "Human-readable explanation." },
          error: {
            type: "string",
            description: "Machine-readable code",
            enum: [
              "VALIDATION_ERROR",
              "UNAUTHORIZED",
              "TOKEN_EXPIRED",
              "SESSION_ENDED",
              "REFRESH_FAILED",
              "NOT_FOUND",
              "DUPLICATE",
              "CATEGORY_IN_USE",
              "TOO_MANY_REQUESTS",
              "WRONG_CODE",
              "OTP_EXPIRED",
              "OTP_INVALID",
              "OTP_LOCKED",
              "MAIL_FAILED",
              "INTERNAL_SERVER_ERROR",
            ],
          },
          details: {
            type: "object",
            additionalProperties: { type: "string" },
            description: "For validation errors: field name → problem.",
          },
        },
      },
      TransactionType: {
        type: "string",
        enum: ["CREDIT", "DEBIT"],
        description: "`CREDIT` = income (money in), `DEBIT` = expense (money out).",
      },

      // ---- Auth ----
      SignupInput: {
        type: "object",
        required: ["firstName", "lastName", "email", "password"],
        properties: {
          firstName: { type: "string", minLength: 2 },
          lastName: { type: "string", minLength: 2 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
        },
        example: {
          firstName: "Asha",
          lastName: "Patel",
          email: "asha@example.com",
          password: "password123",
        },
      },
      SigninInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string" },
        },
        example: { email: "asha@example.com", password: "password123" },
      },
      RefreshInput: {
        type: "object",
        required: ["refreshToken"],
        properties: { refreshToken: { type: "string", description: "From sign-in or a previous refresh." } },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          firstName: { type: "string" },
          lastName: { type: "string" },
          email: { type: "string", format: "email" },
          isFirstTime: {
            type: "boolean",
            description: "True on the first sign-in after registering; create a password with `POST /users/me/create-password`.",
          },
          twoFactorEnabled: {
            type: "boolean",
            description: "When true, sign-in also needs the code emailed to the user (`POST /auth/verify-otp`).",
          },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      TwoFactorChallenge: {
        type: "object",
        description: "Returned by sign-in instead of tokens when two-factor sign-in is on. A code has been emailed.",
        properties: {
          twoFactorRequired: { type: "boolean", const: true },
          challengeToken: {
            type: "string",
            description: "Send to `POST /auth/verify-otp` with the emailed code. Identifies the pending code; it is not the code.",
          },
          email: { type: "string", example: "as•••••••@gmail.com", description: "Where the code was sent (masked)." },
          expiresIn: { type: "integer", example: 300, description: "Seconds until the code stops working." },
        },
      },
      VerifyOtpInput: {
        type: "object",
        required: ["challengeToken", "code"],
        properties: {
          challengeToken: { type: "string", description: "From `POST /auth/signin` or `POST /auth/resend-otp`." },
          code: { type: "string", pattern: "^\\d{6}$", example: "482913", description: "The 6-digit code from the email." },
        },
      },
      ResendOtpInput: {
        type: "object",
        required: ["challengeToken"],
        properties: { challengeToken: { type: "string", description: "The current, unexpired challenge token." } },
      },
      TokenPair: {
        type: "object",
        properties: {
          accessToken: { type: "string", description: "Send as `Authorization: Bearer <token>`." },
          refreshToken: { type: "string", description: "Send to `POST /auth/refresh` when the access token expires." },
          tokenExpiry: { type: "integer", description: "Access token lifetime in seconds.", example: 900 },
        },
      },

      // ---- Budgets ----
      CreateBudgetInput: fromZod(createBudgetSchema, {
        categoryId: "3f1c2b9e-8a4d-4c1e-9b7a-2d5e6f708192",
        amount: 8000,
      }),
      UpdateBudgetInput: fromZod(updateBudgetSchema, { amount: 9000 }),
      Budget: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          amount: { type: "number", example: 8000, description: "Monthly limit." },
          category: {
            type: "object",
            properties: {
              id: { type: "string", format: "uuid" },
              name: { type: "string", example: "Food" },
              color: { type: "string", example: "orange" },
            },
          },
          spent: { type: "number", example: 5200, description: "Debits in this category this month." },
          remaining: { type: "number", example: 2800, description: "amount − spent; negative when over." },
        },
      },

      // ---- Settings ----
      ProfileInput: fromZod(profileSchema, { firstName: "Asha", lastName: "Patel" }),
      ChangePasswordInput: fromZod(changePasswordSchema, {
        currentPassword: "password123",
        newPassword: "newPassword456",
        confirmPassword: "newPassword456",
      }),
      CreatePasswordInput: fromZod(createPasswordSchema, {
        password: "myNewPassword1",
        confirmPassword: "myNewPassword1",
      }),
      TwoFactorInput: fromZod(twoFactorSchema, { enabled: true }),

      // ---- Categories ----
      CategoryInput: fromZod(categorySchema, {
        name: "Rent",
        type: "DEBIT",
        color: "red",
        description: "House rent",
      }),
      Category: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Rent" },
          type: ref("TransactionType"),
          color: { type: "string", example: "red", description: "A Mantine colour name." },
          description: { type: ["string", "null"] },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },

      // ---- Transactions ----
      TransactionInput: fromZod(transactionSchema, {
        type: "CREDIT",
        amount: 45000,
        categoryId: "3f1c2b9e-8a4d-4c1e-9b7a-2d5e6f708192",
        date: "2026-12-01",
        method: "BANK",
        note: "December salary",
      }),
      TransactionPatch: fromZod(transactionPatchSchema, { amount: 250, note: "Dinner with friends" }),
      Transaction: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          type: ref("TransactionType"),
          amount: { type: "number", example: 45000 },
          date: { type: "string", format: "date", example: "2026-12-01" },
          method: { type: "string", enum: ["CASH", "BANK", "UPI", "CARD"] },
          note: { type: ["string", "null"] },
          category: {
            type: "object",
            properties: {
              id: { type: "string", format: "uuid" },
              name: { type: "string", example: "Salary" },
              color: { type: "string", example: "teal" },
            },
          },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      LedgerRow: {
        allOf: [
          ref("Transaction"),
          {
            type: "object",
            properties: {
              balance: {
                type: "number",
                example: 63771,
                description: "Account balance right after this transaction (running total).",
              },
            },
          },
        ],
      },
      TransactionSummary: {
        type: "object",
        properties: {
          credit: { type: "number", example: 99200, description: "Total money in." },
          debit: { type: "number", example: 35429, description: "Total money out." },
          balance: { type: "number", example: 63771, description: "credit − debit" },
        },
      },
    },
  },
  paths: {
    // ------------------------------------------------------------ Auth
    "/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Create an account",
        requestBody: jsonBody("SignupInput"),
        responses: {
          201: ok("Account created", ref("User")),
          400: fail("Missing or invalid field.", "Passwords do not match"),
          409: fail("Email already registered.", "User with this email already exists"),
          500: authErrors[500],
        },
      },
    },
    "/auth/signin": {
      post: {
        tags: ["Auth"],
        summary: "Sign in and get tokens",
        description:
          "If the user has two-factor sign-in on, a right password returns a `TwoFactorChallenge` instead of tokens " +
          "and emails a 6-digit code; finish with `POST /auth/verify-otp`.",
        requestBody: jsonBody("SigninInput"),
        responses: {
          200: ok("Signed in, or a sign-in code was emailed", {
            oneOf: [
              { type: "object", properties: { user: ref("User"), token: ref("TokenPair") } },
              ref("TwoFactorChallenge"),
            ],
          }),
          400: fail("Email or password missing.", "Email and password are required"),
          401: fail("Wrong password.", "Invalid credentials"),
          404: fail("No account with this email.", "User not found"),
          502: fail("Two-factor is on and the code email could not be sent.", "We couldn't email your sign-in code. Please try again.", "MAIL_FAILED"),
          500: authErrors[500],
        },
      },
    },
    "/auth/verify-otp": {
      post: {
        tags: ["Auth"],
        summary: "Finish a two-factor sign-in with the emailed code",
        description:
          "Codes last 5 minutes. Only a hash of the code is stored, one per user; a new code replaces the old one. " +
          "5 wrong codes end the attempt. A code works once.",
        requestBody: jsonBody("VerifyOtpInput"),
        responses: {
          200: ok("Signed in", {
            type: "object",
            properties: { user: ref("User"), token: ref("TokenPair") },
          }),
          400: fail("Not 6 digits, or the wrong code.", "Incorrect code. 4 tries left.", "WRONG_CODE", {
            code: "Incorrect code. 4 tries left.",
          }),
          401: fail(
            "Code expired (`OTP_EXPIRED`) or the challenge token is invalid or already used (`OTP_INVALID`). Sign in again.",
            "Your code has expired. Please sign in again.",
            "OTP_EXPIRED",
          ),
          429: fail("Too many wrong codes for this attempt. Sign in again.", "Too many wrong codes. Please sign in again.", "OTP_LOCKED"),
          500: authErrors[500],
        },
      },
    },
    "/auth/resend-otp": {
      post: {
        tags: ["Auth"],
        summary: "Email a new sign-in code",
        description: "The previous code and challenge token stop working; use the new `challengeToken` returned.",
        requestBody: jsonBody("ResendOtpInput"),
        responses: {
          200: ok("New code emailed", ref("TwoFactorChallenge")),
          401: fail("Challenge expired or invalid. Sign in again.", "Your code has expired. Please sign in again.", "OTP_EXPIRED"),
          502: fail("The code email could not be sent.", "We couldn't email your sign-in code. Please try again.", "MAIL_FAILED"),
          500: authErrors[500],
        },
      },
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Swap a refresh token for a new token pair",
        description: "Call this when a request fails with `TOKEN_EXPIRED`, then retry the request.",
        requestBody: jsonBody("RefreshInput"),
        responses: {
          200: ok("New tokens", {
            type: "object",
            properties: { token: ref("TokenPair") },
          }),
          400: fail("refreshToken missing.", "Invalid input: expected string, received undefined", "VALIDATION_ERROR"),
          401: fail(
            "Refresh token expired, invalid, or the user has logged out since it was issued.",
            "Session expired, please sign in again",
            "REFRESH_FAILED",
          ),
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Log out everywhere",
        description: "Invalidates every access and refresh token this user currently holds, on all devices.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Logged out", { type: "null" }),
          ...authErrors,
        },
      },
    },

    // ------------------------------------------------------------ Categories
    "/categories": {
      get: {
        tags: ["Categories"],
        summary: "List your categories",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "type",
            in: "query",
            required: false,
            description: "Only return income (`CREDIT`) or expense (`DEBIT`) categories.",
            schema: ref("TransactionType"),
          },
        ],
        responses: {
          200: ok("Categories, sorted by type then name", { type: "array", items: ref("Category") }),
          ...authErrors,
        },
      },
      post: {
        tags: ["Categories"],
        summary: "Create a category",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("CategoryInput"),
        responses: {
          201: ok("Category created", ref("Category")),
          400: validationError,
          409: fail("You already have a category with this name and type.", "A category with this name and type already exists", "DUPLICATE"),
          ...authErrors,
        },
      },
    },
    "/categories/{id}": {
      parameters: [idParam],
      put: {
        tags: ["Categories"],
        summary: "Update a category",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("CategoryInput"),
        responses: {
          200: ok("Category updated", ref("Category")),
          400: validationError,
          404: fail("No such category for this user.", "Category not found", "NOT_FOUND"),
          409: fail("You already have a category with this name and type.", "A category with this name and type already exists", "DUPLICATE"),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete a category",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Category deleted", {
            type: "object",
            properties: { id: { type: "string", format: "uuid" } },
          }),
          404: fail("No such category for this user.", "Category not found", "NOT_FOUND"),
          409: fail(
            "The category still has transactions.",
            "This category has transactions, so it can't be deleted",
            "CATEGORY_IN_USE",
          ),
          ...authErrors,
        },
      },
    },

    // ------------------------------------------------------------ Dashboard
    "/dashboard": {
      get: {
        tags: ["Dashboard"],
        summary: "Dashboard data for a year",
        description:
          "Uses the same calculations as Transaction History and Budgets. " +
          "`summary` is all-time (same as `GET /transactions/summary`) and `change` compares this month with last month " +
          "(null when last month had nothing). `monthly` and `byCategory` cover the chosen year. " +
          "`recent` is the latest 5 debits.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "year",
            in: "query",
            required: false,
            description: "Leave out (or send anything invalid) for the current year.",
            schema: { type: "integer", example: 2026 },
          },
        ],
        responses: {
          200: ok("Dashboard", {
            type: "object",
            properties: {
              year: { type: "integer", example: 2026 },
              summary: {
                allOf: [
                  ref("TransactionSummary"),
                  {
                    type: "object",
                    properties: {
                      change: {
                        type: "object",
                        description: "% change, this month vs last month.",
                        properties: {
                          credit: { type: ["integer", "null"], example: 20 },
                          debit: { type: ["integer", "null"], example: -12 },
                          balance: { type: ["integer", "null"], example: 8 },
                        },
                      },
                    },
                  },
                ],
              },
              monthly: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    month: { type: "string", example: "Jan" },
                    credit: { type: "number", example: 45000 },
                    debit: { type: "number", example: 18500 },
                  },
                },
              },
              thisMonth: {
                type: "object",
                description: "The current month (whatever `year` is), one entry per day; days without transactions are 0.",
                properties: {
                  month: { type: "string", example: "2026-12" },
                  days: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        day: { type: "string", example: "5 Dec" },
                        credit: { type: "number", example: 0 },
                        debit: { type: "number", example: 1200 },
                      },
                    },
                  },
                },
              },
              byCategory: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string", example: "Food" },
                    color: { type: "string", example: "orange" },
                    spent: { type: "number", example: 12400 },
                  },
                },
              },
              recent: { type: "array", items: ref("LedgerRow") },
            },
          }),
          ...authErrors,
        },
      },
    },

    // ------------------------------------------------------------ Budgets
    "/budgets": {
      get: {
        tags: ["Budgets"],
        summary: "Your budgets with spending for a month",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "month",
            in: "query",
            required: false,
            description: "YYYY-MM. Leave out (or send anything invalid) for the current month.",
            schema: { type: "string", example: "2026-12" },
          },
        ],
        responses: {
          200: ok("Budgets", {
            type: "object",
            properties: {
              month: { type: "string", example: "2026-12" },
              budgets: { type: "array", items: ref("Budget") },
              totals: {
                type: "object",
                properties: {
                  budget: { type: "number", example: 20000 },
                  spent: { type: "number", example: 12500 },
                  remaining: { type: "number", example: 7500 },
                },
              },
            },
          }),
          ...authErrors,
        },
      },
      post: {
        tags: ["Budgets"],
        summary: "Set a budget for a debit category",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("CreateBudgetInput"),
        responses: {
          201: ok("Budget added", { type: "object", properties: { id: { type: "string", format: "uuid" } } }),
          400: fail(
            "Invalid amount, or the category is missing or not a debit category.",
            "Budgets are only for debit categories",
            "VALIDATION_ERROR",
            { categoryId: "Budgets are only for debit categories" },
          ),
          409: fail("The category already has a budget.", "This category already has a budget", "DUPLICATE"),
          ...authErrors,
        },
      },
    },
    "/budgets/{id}": {
      parameters: [idParam],
      put: {
        tags: ["Budgets"],
        summary: "Change a budget's amount",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("UpdateBudgetInput"),
        responses: {
          200: ok("Budget updated", { type: "object", properties: { id: { type: "string", format: "uuid" } } }),
          400: validationError,
          404: fail("No such budget for this user.", "Budget not found", "NOT_FOUND"),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Budgets"],
        summary: "Delete a budget",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Budget deleted", { type: "object", properties: { id: { type: "string", format: "uuid" } } }),
          404: fail("No such budget for this user.", "Budget not found", "NOT_FOUND"),
          ...authErrors,
        },
      },
    },

    // ------------------------------------------------------------ Settings
    "/users/me": {
      get: {
        tags: ["Settings"],
        summary: "Your profile",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Profile", ref("User")),
          ...authErrors,
        },
      },
      put: {
        tags: ["Settings"],
        summary: "Change your first and last name",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("ProfileInput"),
        responses: {
          200: ok("Profile updated", ref("User")),
          400: fail(
            "Invalid name.",
            "First name must be at least 2 characters",
            "VALIDATION_ERROR",
            { firstName: "First name must be at least 2 characters" },
          ),
          ...authErrors,
        },
      },
    },
    "/users/me/password": {
      put: {
        tags: ["Settings"],
        summary: "Change your password",
        description:
          "Signs out every other device. Returns new tokens for this device; replace the old ones with them.",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("ChangePasswordInput"),
        responses: {
          200: ok("Password changed", {
            type: "object",
            properties: { token: ref("TokenPair") },
          }),
          400: fail(
            "Wrong current password, or the new one is too short, the same, or not confirmed.",
            "Current password is incorrect",
            "VALIDATION_ERROR",
            { currentPassword: "Current password is incorrect" },
          ),
          ...authErrors,
        },
      },
    },

    "/users/me/create-password": {
      post: {
        tags: ["Settings"],
        summary: "Create your password (first sign-in)",
        description:
          "Only while `isFirstTime` is true (right after registering). Saves the password and sets `isFirstTime` to false. " +
          "Tokens stay valid.",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("CreatePasswordInput"),
        responses: {
          200: ok("Password created", ref("User")),
          400: fail("Too short, or not confirmed.", "Passwords do not match", "VALIDATION_ERROR", {
            confirmPassword: "Passwords do not match",
          }),
          409: fail(
            "Already created; change it with PUT /users/me/password instead.",
            "Your password is already created. Change it in Settings.",
            "ALREADY_CREATED",
          ),
          ...authErrors,
        },
      },
    },

    "/users/me/two-factor": {
      put: {
        tags: ["Settings"],
        summary: "Turn two-factor sign-in on or off",
        description: "When on, every sign-in also needs a 6-digit code emailed to the account's address.",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("TwoFactorInput"),
        responses: {
          200: ok("Setting saved", ref("User")),
          400: fail("`enabled` missing or not a boolean.", "enabled must be true or false", "VALIDATION_ERROR", {
            enabled: "enabled must be true or false",
          }),
          ...authErrors,
        },
      },
    },

    "/users/me/sign-out-others": {
      post: {
        tags: ["Settings"],
        summary: "Sign out of all other devices",
        description:
          "Every other device's tokens stop working. Returns new tokens for this device; replace the old ones with them.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Other devices signed out", {
            type: "object",
            properties: { token: ref("TokenPair") },
          }),
          ...authErrors,
        },
      },
    },

    // ------------------------------------------------------------ Transactions
    "/transactions/summary": {
      get: {
        tags: ["Transactions"],
        summary: "Totals for the summary cards",
        description: "Total credit, total debit and balance across all your transactions.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Totals", ref("TransactionSummary")),
          ...authErrors,
        },
      },
    },
    "/transactions": {
      get: {
        tags: ["Transactions"],
        summary: "List your transactions (newest first)",
        description:
          "One page of transactions, each with the running `balance` after it. " +
          "The balance is worked out over all your transactions, so it stays correct when filtering or searching. " +
          "Invalid query values fall back to their defaults.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "type",
            in: "query",
            required: false,
            description: "Only credits or only debits.",
            schema: ref("TransactionType"),
          },
          {
            name: "search",
            in: "query",
            required: false,
            description: "Matches the category name or the note (case-insensitive).",
            schema: { type: "string", maxLength: 100 },
          },
          { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
          {
            name: "limit",
            in: "query",
            required: false,
            description: "Rows per page.",
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
          },
        ],
        responses: {
          200: ok("A page of transactions", {
            type: "object",
            properties: {
              items: { type: "array", items: ref("LedgerRow") },
              pagination: {
                type: "object",
                properties: {
                  page: { type: "integer", example: 1 },
                  limit: { type: "integer", example: 10 },
                  total: { type: "integer", example: 12 },
                  totalPages: { type: "integer", example: 2 },
                },
              },
            },
          }),
          ...authErrors,
        },
      },
      post: {
        tags: ["Transactions"],
        summary: "Add a credit or debit",
        description: "`categoryId` must be one of your categories, of the same type as the transaction.",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("TransactionInput"),
        responses: {
          201: ok("Transaction added", ref("Transaction")),
          400: fail(
            "Invalid field, or the category is missing or of the other type.",
            "Choose a credit category",
            "VALIDATION_ERROR",
            { categoryId: "Choose a credit category" },
          ),
          ...authErrors,
        },
      },
    },
    "/transactions/{id}": {
      parameters: [idParam],
      patch: {
        tags: ["Transactions"],
        summary: "Update a transaction",
        description:
          "Send only the fields to change (at least one); the rest keep their saved values. " +
          "`note: null` (or \"\") clears the note. After merging, `categoryId` must be one of your categories, " +
          "of the same type as the transaction.",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody("TransactionPatch"),
        responses: {
          200: ok("Transaction updated", ref("Transaction")),
          400: fail(
            "Invalid field, or the category is missing or of the other type.",
            "Choose a debit category",
            "VALIDATION_ERROR",
            { categoryId: "Choose a debit category" },
          ),
          404: fail("No such transaction for this user.", "Transaction not found", "NOT_FOUND"),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Transactions"],
        summary: "Delete a transaction",
        security: [{ bearerAuth: [] }],
        responses: {
          200: ok("Transaction deleted", {
            type: "object",
            properties: { id: { type: "string", format: "uuid" } },
          }),
          404: fail("No such transaction for this user.", "Transaction not found", "NOT_FOUND"),
          ...authErrors,
        },
      },
    },
  },
});
