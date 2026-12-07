import {
  IoBarChartOutline,
  IoGridOutline,
  IoListOutline,
  IoPricetagsOutline,
  IoWalletOutline,
} from "react-icons/io5";

export const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: IoGridOutline },
  {
    label: "Amount Management",
    href: "/amount-management",
    icon: IoWalletOutline,
  },
  {
    label: "Transaction History",
    href: "/transaction-history",
    icon: IoListOutline,
  },
  { label: "Category", href: "/category", icon: IoPricetagsOutline },
  { label: "Report", href: "/report", icon: IoBarChartOutline },
];