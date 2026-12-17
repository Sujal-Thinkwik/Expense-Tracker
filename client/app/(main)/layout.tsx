"use client";

import ActivityStyleGuard from "@/common/ActivityStyleGuard";
import Logo from "@/common/Logo";
import LogoMark from "@/common/LogoMark";
import LogoutNavItem from "@/components/auth/logout/LogoutNavItem";
import WebHeader from "@/components/header/WebHeader";
import AppWalkthrough from "@/components/walkthrough/AppWalkthrough";
import { clearWalkthrough, isWalkthroughQueued } from "@/components/walkthrough/walkthroughQueue";
import {
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Center,
  CloseButton,
  Divider,
  Group,
  NavLink,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { useDisclosure, useMediaQuery, useMounted } from "@mantine/hooks";
import Link from "next/link";
import { useAppSelector } from "@/store";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IoChevronBack } from "react-icons/io5";

import { navItems } from "@/config/navlink";

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Mobile menu (drawer) open state.
  const [opened, { toggle, close }] = useDisclosure();
  const [collapsed, { toggle: toggleCollapsed }] = useDisclosure(true);
  const pathname = usePathname();
  const isMobile = useMediaQuery("(max-width: 48em)");
  const mini = collapsed && !isMobile;
  const [tourActive, setTourActive] = useState(false);

  // First sign-in after registering: they must create a password before using the app.
  const router = useRouter();
  const mounted = useMounted();
  const isFirstTime = useAppSelector((state) => state.app.auth.user?.isFirstTime);
  const userId = useAppSelector((state) => state.app.auth.user?.id);
  useEffect(() => {
    if (mounted && isFirstTime) router.replace("/create-password");
  }, [mounted, isFirstTime, router]);

  // Walkthrough: starts by itself only right after a first login (queued when the
  // new user creates their password). Anyone can replay it from the header button.
  useEffect(() => {
    if (!mounted || isFirstTime || !userId || !isWalkthroughQueued(userId)) return;
    // Next frame, so the sidebar and header the tour points at are on screen.
    const frame = window.requestAnimationFrame(() => setTourActive(true));
    return () => window.cancelAnimationFrame(frame);
  }, [mounted, isFirstTime, userId]);

  const closeTour = () => {
    clearWalkthrough();
    setTourActive(false);
  };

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
          <Group h="100%" px={{ base: "md", sm: "xl" }} wrap="nowrap">
            {/* Mobile: menu button and brand mark on the left */}
            <Group gap="sm" hiddenFrom="sm" wrap="nowrap">
              <Burger data-tour="mobile-menu" opened={opened} onClick={toggle} size="sm" aria-label="Open menu" />
            </Group>
            <Box flex={1} h="100%">
              <WebHeader onStartTour={() => setTourActive(true)} />
            </Box>
          </Group>
        </AppShell.Header>
        <AppShell.Navbar
          data-tour="navigation"
          p="md"
          style={{
            borderRight: "1px solid var(--mantine-color-gray-2)",
            transition: "width 200ms ease",
          }}
        >
          <Group h={36} justify="space-between" wrap="nowrap">
            {mini ? (
              <Center w="100%">
                <LogoMark size={36} />
              </Center>
            ) : (
              <Logo withDescription={false} align="left" />
            )}

            {/* Close button for the mobile menu */}
            <CloseButton
              hiddenFrom="sm"
              onClick={close}
              size="lg"
              radius="xl"
              aria-label="Close menu"
            />
          </Group>

          <Stack gap="md" mt="lg">
            {navItems.map((group, index) => (
              <Stack key={group.label ?? index} gap="xs">
                {/* Group heading; the collapsed sidebar shows a thin line instead. */}
                {group.label &&
                  (mini ? (
                    <Divider color="gray.2" mx="xs" />
                  ) : (
                    <Text fw={700} size="xs" c="gray.5" tt="uppercase">
                      {group.label}
                    </Text>
                  ))}

                {group.children.map((item) => {
                  // Match on the path only, so "/settings?tab=profile" is active on any Settings tab.
                  const active = pathname === item.href.split("?")[0];
                  return (
                    <Tooltip
                      key={item.href}
                      label={item.label}
                      position="right"
                      withArrow
                      disabled={!mini}
                    >
                      <NavLink
                        data-tour={`nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}
                        component={Link}
                        href={item.href}
                        label={mini ? undefined : item.label}
                        aria-label={item.label}
                        // Close the mobile menu after choosing a page.
                        onClick={close}
                        leftSection={<item.icon size={mini ? 20 : 18} />}
                        active={active}
                        variant={active ? "light" : "subtle"}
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
                  );
                })}
              </Stack>
            ))}
          </Stack>

          {/* Pinned to the bottom of the sidebar */}
          <Stack gap="xs" mt="auto" pt="md" style={{ borderTop: "1px solid var(--mantine-color-gray-2)" }}>
            <LogoutNavItem mini={mini} onOpen={close} />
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
              bottom={16}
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
          <Box data-tour="page-content" p="md" mih="60vh">
            {children}
          </Box>
        </AppShell.Main>
      </AppShell>
      <AppWalkthrough
        active={tourActive}
        isMobile={Boolean(isMobile)}
        onClose={closeTour}
      />
    </ActivityStyleGuard>
  );
};

export default MainLayout;
