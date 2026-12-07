"use client";

import ActivityStyleGuard from "@/components/common/ActivityStyleGuard";
import Logo from "@/components/common/Logo";
import WebHeader from "@/components/header/WebHeader";
import {
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Group,
  NavLink,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IoChevronBack } from "react-icons/io5";

import { navItems } from "../navlink";

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [opened, { toggle }] = useDisclosure();
  const [collapsed, { toggle: toggleCollapsed }] = useDisclosure(false);
  const pathname = usePathname();

  // The icon-only ("mini") navbar only applies on desktop. On mobile the
  // navbar is a full-width drawer opened with the burger.
  const isMobile = useMediaQuery("(max-width: 48em)");
  const mini = collapsed && !isMobile;

  return (
    <ActivityStyleGuard>
      <AppShell
        header={{ height: 75 }}
        navbar={{
          width: { base: 300, sm: collapsed ? 80 : 280 },
          breakpoint: "sm",
          collapsed: { mobile: !opened },
        }}
        padding="md"
        layout="alt"
      >
        <AppShell.Header style={{ borderBottom: "1px solid var(--mantine-color-gray-1)" }}>
          <Group h="100%" px="xl">
            <WebHeader />
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          </Group>
        </AppShell.Header>
        <AppShell.Navbar
          p="md"
          py="lg"
          style={{
            borderRight: "1px solid var(--mantine-color-gray-2)",
            transition: "width 200ms ease",
          }}
        >
          <Box h={36}>
            {mini ? (
              <Title order={3} ta="center" c="primary">
                E.
              </Title>
            ) : (
              <Logo withDescription={false} align="left" />
            )}
          </Box>

          <Stack gap="xs" mt="lg">
            <Text
              fw={700}
              size="xs"
              c="gray.5"
              tt="uppercase"
              ta={mini ? "center" : "left"}
            >
              {mini ? "Menu" : "Navigation"}
            </Text>

            {navItems.map((item) => (
              <Tooltip
                key={item.href}
                label={item.label}
                position="right"
                withArrow
                disabled={!mini}
              >
                <NavLink
                  component={Link}
                  href={item.href}
                  label={mini ? undefined : item.label}
                  aria-label={item.label}
                  leftSection={<item.icon size={mini ? 20 : 18} />}
                  active={pathname === item.href}
                  variant={pathname === item.href ? "filled" : "subtle"}
                  color="primary"
                  fw={600}
                  style={{ borderRadius: "10px" }}
                  styles={
                    mini
                      ? {
                          root: { justifyContent: "center" },
                          section: { marginInlineEnd: 0 },
                          body: { display: "none" },
                        }
                      : undefined
                  }
                />
              </Tooltip>
            ))}
          </Stack>

          {/* Collapse toggle, sitting half over the navbar's right border */}
          <Tooltip
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            position="right"
            withArrow
          >
            <ActionIcon
              visibleFrom="sm"
              onClick={toggleCollapsed}
              variant="default"
              radius="xl"
              size={32}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              pos="absolute"
              bottom={40}
              right={-16}
              style={{
                zIndex: 1,
                boxShadow: "var(--mantine-shadow-sm)",
              }}
            >
              <IoChevronBack
                size={16}
                style={{
                  transform: collapsed ? "rotate(180deg)" : "none",
                  transition: "transform 200ms ease",
                }}
              />
            </ActionIcon>
          </Tooltip>
        </AppShell.Navbar>
        <AppShell.Main bg="gray.0">
          <Box p="md">{children}</Box>
        </AppShell.Main>
      </AppShell>
    </ActivityStyleGuard>
  );
};

export default MainLayout;
