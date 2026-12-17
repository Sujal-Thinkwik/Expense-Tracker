import type { IconType } from "react-icons";
import {
  IoGridOutline,
  IoPieChartOutline,
  IoPricetagsOutline,
  IoSettingsOutline,
} from "react-icons/io5";
import { PiWalletLight } from "react-icons/pi";

export type NavItem = {
  label: string;
  href: string;
  icon: IconType;
};

/**
 * A block of sidebar links. With a `label`, it's shown as a small heading
 * above its `children`; without one, the children are shown directly.
 */
export type NavGroup = {
  label?: string;
  children: NavItem[];
};

export const navItems: NavGroup[] = [
  {
    label: "Navigation",
    children: [{ label: "Dashboard", href: "/dashboard", icon: IoGridOutline }],
  },
  {
    label: "Finance",
    children: [
      {
        label: "Transaction History",
        href: "/transaction-history",
        icon: PiWalletLight,
      },
      { label: "Budgets", href: "/budgets", icon: IoPieChartOutline },
    ],
  },
  {
    label: "Category",
    children: [
      { label: "Category", href: "/category", icon: IoPricetagsOutline },
    ],
  },
  {
    label: "Account",
    children: [
      { label: "Settings", href: "/settings?tab=profile", icon: IoSettingsOutline },
    ],
  },
];
