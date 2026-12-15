import type { Category } from "../entities/category.entity.js";
import type { PaymentMethod, TransactionType } from "../entities/enums.js";
import type { User } from "../entities/user.entity.js";

export type { PaymentMethod, TransactionType } from "../entities/enums.js";

// ── Users ────────────────────────────────────────────────────────────────────

/** A user row as the services return it (includes the password hash: never send it out). */
export type UserRecord = Omit<User, "categories" | "transactions" | "budgets">;

export type CreateUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

// ── Categories ───────────────────────────────────────────────────────────────

/** A category as the API returns it. */
export type CategoryRecord = Pick<
  Category,
  "id" | "name" | "type" | "color" | "description" | "createdAt" | "updatedAt"
>;

// ── Transactions ─────────────────────────────────────────────────────────────

export type TransactionRecord = {
  id: string;
  type: TransactionType;
  amount: number;
  /** YYYY-MM-DD */
  date: string;
  method: PaymentMethod;
  note: string | null;
  createdAt: Date;
  category: { id: string; name: string; color: string };
};

/** A transaction plus the account balance right after it (like a bank statement). */
export type LedgerRecord = TransactionRecord & { balance: number };

export type TransactionSummary = { credit: number; debit: number; balance: number };

// ── Budgets ──────────────────────────────────────────────────────────────────

/** A budget as the API returns it, with this month's spending. */
export type BudgetRecord = {
  id: string;
  /** The monthly limit. */
  amount: number;
  category: { id: string; name: string; color: string };
  /** Debits in this category during the month. */
  spent: number;
  /** amount − spent; negative when over budget. */
  remaining: number;
};
