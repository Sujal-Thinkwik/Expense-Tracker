/** 1234.5 -> "₹ 1,234.50"; negatives as "−₹ 300.00". */
export const formatCurrency = (value: number) =>
  `${value < 0 ? "−" : ""}₹ ${Math.abs(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-05" -> "05 Dec 2026". Parsed by hand so it never shifts with time zones. */
export const formatDate = (value: string) => {
  const [year, month, day] = value.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
};

/** Today as YYYY-MM-DD in the user's time zone. Call only in the browser (e.g. on click). */
export const todayISO = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
