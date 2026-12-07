"use client";

import ActivityStyleGuard from "@/components/common/ActivityStyleGuard";
import Logo from "@/components/common/Logo";
import {
  Anchor,
  AppShell,
  Burger,
  Button,
  Container,
  Divider,
  Group,
  Stack,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import Link from "next/link";
import HomeFooter from "./HomeFooter";
import { homeNavLinks } from "./homeLinks";

const AuthButtons: React.FC<{ fullWidth?: boolean; onClick?: () => void }> = ({
  fullWidth,
  onClick,
}) => (
  <>
    <Button
      component={Link}
      href="/signin"
      variant="default"
      radius="md"
      fullWidth={fullWidth}
      onClick={onClick}
    >
      Sign in
    </Button>
    <Button
      component={Link}
      href="/signup"
      radius="md"
      fullWidth={fullWidth}
      onClick={onClick}
    >
      Sign up
    </Button>
  </>
);

const HomeLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [opened, { toggle, close }] = useDisclosure();

  return (
    <ActivityStyleGuard>
      <AppShell
        header={{ height: 70 }}
        navbar={{
          width: 280,
          breakpoint: "sm",
          collapsed: { mobile: !opened, desktop: true },
        }}
      >
        <AppShell.Header
          style={{
            background: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Container size="xl" h='100%'>
            <Group h="100%"  justify="space-between">
              <Anchor component={Link} href="/" underline="never" c="dark">
                <Logo withDescription={false} align="left" />
              </Anchor>

              <Group gap="xl" visibleFrom="sm">
                {homeNavLinks.map((link) => (
                  <Anchor
                    key={link.href}
                    href={link.href}
                    c="dark"
                    fw={600}
                    fz="sm"
                    underline="never"
                  >
                    {link.label}
                  </Anchor>
                ))}
              </Group>

              <Group gap="sm" visibleFrom="sm">
                <AuthButtons />
              </Group>

              <Burger
                opened={opened}
                onClick={toggle}
                hiddenFrom="sm"
                size="sm"
              />
            </Group>
          </Container>
        </AppShell.Header>

        {/* Mobile menu */}
        <AppShell.Navbar p="md">
          <Stack gap="sm">
            {homeNavLinks.map((link) => (
              <Anchor
                key={link.href}
                href={link.href}
                c="dark"
                fw={600}
                underline="never"
                onClick={close}
              >
                {link.label}
              </Anchor>
            ))}
            <Divider my="xs" />
            <AuthButtons fullWidth onClick={close} />
          </Stack>
        </AppShell.Navbar>

        <AppShell.Main>
          {children}
          <HomeFooter />
        </AppShell.Main>
      </AppShell>
    </ActivityStyleGuard>
  );
};

export default HomeLayout;
