// Sample data for the dashboard. Replace with API data once the endpoints exist.

export const summaryData = [
  { title: "Income", amount: 45000, change: 20, trend: "up" as const },
  { title: "Expenses", amount: 18500, change: 12, trend: "down" as const },
  { title: "Balance", amount: 26500, change: 32, trend: "up" as const },
];

export const monthlyData = [
  { month: "Jan", Income: 6800, Expenses: 8000 },
  { month: "Feb", Income: 8200, Expenses: 10500 },
  { month: "Mar", Income: 16200, Expenses: 12100 },
  { month: "Apr", Income: 13000, Expenses: 19300 },
  { month: "May", Income: 15600, Expenses: 11300 },
  { month: "Jun", Income: 12600, Expenses: 16200 },
  { month: "Jul", Income: 22000, Expenses: 13600 },
  { month: "Aug", Income: 18400, Expenses: 14900 },
  { month: "Sep", Income: 17100, Expenses: 12200 },
  { month: "Oct", Income: 19800, Expenses: 15800 },
  { month: "Nov", Income: 16500, Expenses: 17400 },
  { month: "Dec", Income: 23400, Expenses: 19100 },
];

export const cashFlowByMonth: Record<string, { balance: number; borrow: number; debt: number }> = {
  Apr: { balance: 9000, borrow: 6000, debt: 4000 },
  May: { balance: 11000, borrow: 5000, debt: 3500 },
  Jun: { balance: 12500, borrow: 9000, debt: 5500 },
  Jul: { balance: 14000, borrow: 4000, debt: 3000 },
};

export type PayMethod = "Cash" | "Credit" | "Bank" | "UPI";
export type Classify = "Minimum" | "Standard" | "Waste" | "Essential";

export type Expense = {
  id: number;
  name: string;
  price: number;
  pay: PayMethod;
  classify: Classify;
  time: string;
};

export const recentExpenses: Expense[] = [
  { id: 1, name: "Running shoes", price: 3500, pay: "Cash", classify: "Minimum", time: "Today" },
  { id: 2, name: "Smartphone", price: 69999, pay: "Credit", classify: "Standard", time: "Yesterday" },
  { id: 3, name: "Laptop 14\" - 16GB", price: 119999, pay: "Credit", classify: "Minimum", time: "26/11/2026" },
  { id: 4, name: "Lunch", price: 450, pay: "Bank", classify: "Waste", time: "24/11/2026" },
  { id: 5, name: "Online course", price: 1299, pay: "UPI", classify: "Essential", time: "15/11/2026" },
];

export const formatCurrency = (value: number) =>
  `₹ ${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
