"use client";

import { navItems, type NavItem } from "@/config/navlink";
import { Autocomplete, Group, Text } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IoSearch } from "react-icons/io5";

// Menu items by label, to find the page (and icon) of the chosen option.
const itemsByLabel = new Map<string, NavItem>(
  navItems.flatMap((group) => group.children).map((item) => [item.label, item]),
);

// Options grouped the same way as the sidebar; unlabelled groups go under "Pages".
const options = navItems.map((group) => ({
  group: group.label ?? "Pages",
  items: group.children.map((item) => item.label),
}));

/** Header search over the sidebar menu: pick a page to go to it. */
const NavSearch = () => {
  const router = useRouter();
  const [value, setValue] = useState("");

  const goTo = (label: string) => {
    const item = itemsByLabel.get(label);
    if (!item) return;
    router.push(item.href);
    setValue(""); // ready for the next search
  };

  return (
    <Autocomplete
      data-tour="menu-search"
      visibleFrom="md"
      w={350}
      variant="filled"
      size="md"
      placeholder="Search menu..."
      aria-label="Search menu"
      leftSection={<IoSearch size={18} />}
      data={options}
      value={value}
      onChange={setValue}
      onOptionSubmit={goTo}
      // × button on the right once something is typed.
      clearable
      clearButtonProps={{ "aria-label": "Clear search" }}
      limit={8}
      maxDropdownHeight={320}
      comboboxProps={{ shadow: "md", radius: "md" }}
      renderOption={({ option }) => {
        const Icon = itemsByLabel.get(option.value)?.icon;
        return (
          <Group gap="sm" wrap="nowrap">
            {Icon && <Icon size={16} />}
            <Text fz="sm">{option.value}</Text>
          </Group>
        );
      }}
    />
  );
};

export default NavSearch;
