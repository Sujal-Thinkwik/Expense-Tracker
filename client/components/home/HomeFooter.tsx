import Logo from "@/components/common/Logo";
import {
  Anchor,
  Box,
  Button,
  Container,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import Link from "next/link";
import { homeNavLinks } from "./homeLinks";

const HomeFooter = () => {
  // Read the current year only in the browser: with cacheComponents, calling
  // new Date() during the build-time prerender is not allowed.
  const mounted = useMounted();
  const year = mounted ? new Date().getFullYear() : null;

  return (
    <Box component="footer">
      {/* Call to action */}
      <Box
        py={{ base: 50, md: 70 }}
        style={{
          background: "linear-gradient(135deg, #0058e4 0%, #7950f2 100%)",
        }}
      >
        <Container size="xl">
          <Stack align="center" gap="md">
            <Title order={2} c="white" ta="center" fz={{ base: 26, sm: 34 }}>
              Ready to take control of your finances?
            </Title>
            <Text c="white" opacity={0.85} ta="center">
              Join now and start tracking your expenses today.
            </Text>
            <Group mt="sm">
              <Button
                component={Link}
                href="/signup"
                size="md"
                radius="md"
                color="white"
                c="primary"
              >
                Create free account
              </Button>
              <Button
                component={Link}
                href="/signin"
                size="md"
                radius="md"
                variant="outline"
                color="white"
              >
                Sign in
              </Button>
            </Group>
          </Stack>
        </Container>
      </Box>

      {/* Footer links */}
      <Box py={50} bg="dark.8">
        <Container size="xl">
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xl">
            <Stack gap="xs" c="white">
              <Logo withDescription={false} align="left" />
              <Text c="gray.5" fz="sm" maw={280}>
                Manage your expenses and track your finances effortlessly.
              </Text>
            </Stack>

            <Stack gap="xs">
              <Text c="white" fw={700}>
                Explore
              </Text>
              {homeNavLinks.map((link) => (
                <Anchor key={link.href} href={link.href} c="gray.5" fz="sm">
                  {link.label}
                </Anchor>
              ))}
            </Stack>

            <Stack gap="xs">
              <Text c="white" fw={700}>
                Account
              </Text>
              <Anchor component={Link} href="/signin" c="gray.5" fz="sm">
                Sign in
              </Anchor>
              <Anchor component={Link} href="/signup" c="gray.5" fz="sm">
                Sign up
              </Anchor>
            </Stack>
          </SimpleGrid>

          <Divider my="xl" color="dark.5" />
          <Text c="gray.6" fz="sm" ta="center">
            © {year} Expense Tracker. All rights reserved.
          </Text>
        </Container>
      </Box>
    </Box>
  );
};

export default HomeFooter;
