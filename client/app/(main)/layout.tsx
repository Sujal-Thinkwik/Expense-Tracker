"use client";

import Logo from "@/components/common/Logo";
import WebHeader from "@/components/header/WebHeader";
import {
  AppShell,
  Box,
  Burger,
  Divider,
  Group,
  NavLink,
  Stack,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Amount Management", href: "/amount-management" },
  { label: "Transaction History", href: "/transaction-history" },
  { label: "Report", href: "/report" },
];

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [opened, { toggle }] = useDisclosure();
  const pathname = usePathname();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 300, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="md"
      layout="alt"
    >
      <AppShell.Header>
        <Group h="100%" px="xl">
          <WebHeader />
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="md">
        <Box >
          <Logo withDescription={false} align="left" />
        </Box>

        <Stack gap="xs" mt='lg'>
          <Text fw={700} size="xs" c="gray.5" tt="uppercase">
            Navigation
          </Text>

          {navItems.map((item) => (
            <NavLink
              key={item.href}
              component={Link}
              href={item.href}
              label={item.label}
              active={pathname === item.href}
              variant={pathname === item.href ? "filled" : "subtle"}
              color="primary"
              fw={600}
              style={{ borderRadius: "10px" }}
            />
          ))}
        </Stack>
      </AppShell.Navbar>
      <AppShell.Main bg="gray.0">
        <Box p="md">{children}</Box>
      </AppShell.Main>
    </AppShell>
  );
};

export default MainLayout;
