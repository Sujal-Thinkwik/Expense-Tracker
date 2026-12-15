/** Whether money comes in (salary) or goes out (rent). Postgres enum "transaction_type". */
export const TRANSACTION_TYPES = ["CREDIT", "DEBIT"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const PAYMENT_METHODS = ["CASH", "BANK", "UPI", "CARD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
