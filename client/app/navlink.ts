import type { IconType } from "react-icons";
import {
  IoGridOutline,
  IoListOutline,
  IoPricetagsOutline,
  IoSettingsOutline,
  IoWalletOutline,
} from "react-icons/io5";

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
        label: "Amount Management",
        href: "/amount-management",
        icon: IoWalletOutline,
      },
      {
        label: "Transaction History",
        href: "/transaction-history",
        icon: IoListOutline,
      },
      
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
      { label: "Settings", href: "/settings", icon: IoSettingsOutline },
    ],
  },
];
