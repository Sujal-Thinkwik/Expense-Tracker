"use client";

import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Group,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import Link from "next/link";
import { IoMdTrendingDown, IoMdTrendingUp } from "react-icons/io";
import { IoArrowForward, IoWalletOutline } from "react-icons/io5";

const previewStats = [
  { label: "Credited", amount: "₹ 45,000", icon: IoMdTrendingUp, color: "green" },
  { label: "Debited", amount: "₹ 18,500", icon: IoMdTrendingDown, color: "red" },
];

const HeroBanner = () => {
  return (
    <Box
      id="home"
      pos="relative"
      py={{ base: 60, md: 100 }}
      style={{
        overflow: "hidden",
        background: "linear-gradient(180deg, #f8faff 0%, #ffffff 100%)",
        scrollMarginTop: 70,
      }}
    >
      {/* Decorative blurred circles (same style as the auth pages) */}
      <Box
        pos="absolute"
        w={350}
        h={350}
        style={{
          top: -120,
          right: -100,
          borderRadius: "50%",
          background: "#7950f2",
          filter: "blur(110px)",
          opacity: 0.3,
          pointerEvents: "none",
        }}
      />
      <Box
        pos="absolute"
        w={350}
        h={350}
        style={{
          bottom: -140,
          left: -100,
          borderRadius: "50%",
          background: "#339af0",
          filter: "blur(110px)",
          opacity: 0.3,
          pointerEvents: "none",
        }}
      />

      <Container size="xl" pos="relative" style={{ zIndex: 1 }}>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing={60} verticalSpacing={50}>
          <Stack justify="center" gap="lg">
            <Badge variant="light" size="lg" radius="xl" w="fit-content">
              Smart money management
            </Badge>
            <Title
              order={1}
              fz={{ base: 36, sm: 48 }}
              fw={800}
              lh={1.15}
            >
              Take control of your{" "}
              <Text component="span" c="primary" inherit>
                expenses
              </Text>
              , one transaction at a time.
            </Title>
            <Text c="dimmed" fz="lg" maw={520}>
              Record your income and spending, review your transaction history
              and get clear reports — so you always know where your money goes.
            </Text>
            <Group gap="md" mt="sm">
              <Button
                component={Link}
                href="/signup"
                size="md"
                radius="md"
                rightSection={<IoArrowForward />}
              >
                Get started free
              </Button>
              <Button
                component={Link}
                href="/signin"
                size="md"
                radius="md"
                variant="default"
              >
                I already have an account
              </Button>
            </Group>
          </Stack>

          {/* Preview card */}
          <Card shadow="xl" radius="lg" padding="xl" withBorder>
            <Group justify="space-between" mb="lg">
              <Box>
                <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
                  Current balance
                </Text>
                <Text fz={32} fw={800}>
                  ₹ 26,500.00
                </Text>
              </Box>
              <ThemeIcon size={56} radius="lg" variant="light">
                <IoWalletOutline size={28} />
              </ThemeIcon>
            </Group>

            <SimpleGrid cols={2} spacing="md" mb="lg">
              {previewStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} radius="md" padding="md" bg="gray.0">
                    <Group gap="sm">
                      <ThemeIcon variant="light" color={stat.color} radius="md">
                        <Icon size={18} />
                      </ThemeIcon>
                      <Box>
                        <Text fz="xs" c="dimmed">
                          {stat.label}
                        </Text>
                        <Text fw={700}>{stat.amount}</Text>
                      </Box>
                    </Group>
                  </Card>
                );
              })}
            </SimpleGrid>

            <Group justify="space-between" mb={6}>
              <Text fz="sm" fw={600}>
                Monthly budget used
              </Text>
              <Text fz="sm" c="dimmed">
                41%
              </Text>
            </Group>
            <Progress value={41} radius="xl" size="lg" />
          </Card>
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default HeroBanner;
