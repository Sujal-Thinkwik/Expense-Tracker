import type { Transaction } from "./transaction.types";

// Sample data for the design. Replace with the transactions API once it exists.
export const SAMPLE_TRANSACTIONS: Transaction[] = [
  { id: "t01", type: "CREDIT", amount: 45000, date: "2026-11-01", category: { id: "c1", name: "Salary", color: "teal" }, method: "BANK", note: "November salary" },
  { id: "t02", type: "DEBIT", amount: 12000, date: "2026-11-02", category: { id: "c2", name: "Rent", color: "red" }, method: "BANK", note: "House rent" },
  { id: "t03", type: "DEBIT", amount: 2350, date: "2026-11-05", category: { id: "c3", name: "Groceries", color: "orange" }, method: "UPI", note: "Weekly shopping" },
  { id: "t04", type: "DEBIT", amount: 1299, date: "2026-11-09", category: { id: "c4", name: "Education", color: "violet" }, method: "CARD", note: "Online course" },
  { id: "t05", type: "CREDIT", amount: 8000, date: "2026-11-14", category: { id: "c5", name: "Freelance", color: "cyan" }, method: "UPI", note: "Logo design project" },
  { id: "t06", type: "DEBIT", amount: 450, date: "2026-11-18", category: { id: "c6", name: "Food", color: "yellow" }, method: "CASH", note: "Lunch with team" },
  { id: "t07", type: "DEBIT", amount: 1850, date: "2026-11-22", category: { id: "c7", name: "Utilities", color: "blue" }, method: "UPI", note: "Electricity bill" },
  { id: "t08", type: "DEBIT", amount: 3500, date: "2026-11-27", category: { id: "c8", name: "Shopping", color: "pink" }, method: "CARD", note: "Running shoes" },
  { id: "t09", type: "CREDIT", amount: 45000, date: "2026-12-01", category: { id: "c1", name: "Salary", color: "teal" }, method: "BANK", note: "December salary" },
  { id: "t10", type: "DEBIT", amount: 12000, date: "2026-12-02", category: { id: "c2", name: "Rent", color: "red" }, method: "BANK", note: "House rent" },
  { id: "t11", type: "DEBIT", amount: 1980, date: "2026-12-04", category: { id: "c3", name: "Groceries", color: "orange" }, method: "UPI", note: null },
  { id: "t12", type: "CREDIT", amount: 1200, date: "2026-12-06", category: { id: "c9", name: "Refund", color: "green" }, method: "UPI", note: "Order refund" },
];
