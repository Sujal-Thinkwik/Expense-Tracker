"use client";

import {
  Box,
  Card,
  Container,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IoBarChartOutline,
  IoListOutline,
  IoLockClosedOutline,
  IoPhonePortraitOutline,
  IoSwapVerticalOutline,
  IoWalletOutline,
} from "react-icons/io5";

const features = [
  {
    icon: IoWalletOutline,
    title: "Amount management",
    description:
      "Add credits and debits in seconds and keep your balance always up to date.",
    color: "primary",
  },
  {
    icon: IoListOutline,
    title: "Transaction history",
    description:
      "Browse, search and filter every transaction you have ever recorded.",
    color: "violet",
  },
  {
    icon: IoBarChartOutline,
    title: "Insightful reports",
    description:
      "Visual charts and summaries that show exactly where your money goes.",
    color: "teal",
  },
  {
    icon: IoSwapVerticalOutline,
    title: "Income vs. expense",
    description:
      "Compare what comes in against what goes out and spot trends early.",
    color: "orange",
  },
  {
    icon: IoLockClosedOutline,
    title: "Secure by design",
    description:
      "Your data is protected with token-based authentication and encryption.",
    color: "red",
  },
  {
    icon: IoPhonePortraitOutline,
    title: "Works everywhere",
    description:
      "A responsive interface that feels right on desktop, tablet and mobile.",
    color: "cyan",
  },
];

const steps = [
  { title: "Create an account", description: "Sign up for free in under a minute." },
  { title: "Record transactions", description: "Log your income and expenses as they happen." },
  { title: "Track & improve", description: "Review reports and make smarter decisions." },
];

const SectionHeading: React.FC<{ eyebrow: string; title: string; description: string }> = ({
  eyebrow,
  title,
  description,
}) => (
  <Stack align="center" gap="xs" mb={50}>
    <Text c="primary" fw={700} tt="uppercase" fz="sm">
      {eyebrow}
    </Text>
    <Title order={2} ta="center" fz={{ base: 28, sm: 36 }}>
      {title}
    </Title>
    <Text c="dimmed" ta="center" maw={560}>
      {description}
    </Text>
  </Stack>
);

const FeaturesSection = () => {
  return (
    <>
      <Box id="features" bg="gray.1" py={{ base: 60, md: 90 }} style={{ scrollMarginTop: 70 }}>
        <Container size="xl">
          <SectionHeading
            eyebrow="Features"
            title="Everything you need to manage money"
            description="Simple tools that make tracking your daily finances effortless."
          />

          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  shadow="sm"
                  radius="lg"
                  padding="xl"
                  withBorder
                >
                  <ThemeIcon
                    size={54}
                    radius="md"
                    variant="light"
                    color={feature.color}
                  >
                    <Icon size={26} />
                  </ThemeIcon>
                  <Text fw={700} fz="lg" mt="md">
                    {feature.title}
                  </Text>
                  <Text c="dimmed" fz="sm" mt="xs">
                    {feature.description}
                  </Text>
                </Card>
              );
            })}
          </SimpleGrid>
        </Container>
      </Box>

      <Box
        id="how-it-works"
        py={{ base: 60, md: 90 }}
        bg="gray.0"
        style={{ scrollMarginTop: 70 }}
      >
        <Container size="lg">
          <SectionHeading
            eyebrow="How it works"
            title="Get started in three simple steps"
            description="No complicated setup — start tracking right away."
          />

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
            {steps.map((step, index) => (
              <Stack key={step.title} align="center" gap="xs">
                <ThemeIcon size={60} radius="xl" fz={24} fw={800}>
                  {index + 1}
                </ThemeIcon>
                <Text fw={700} fz="lg" mt="sm">
                  {step.title}
                </Text>
                <Text c="dimmed" ta="center" fz="sm">
                  {step.description}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Container>
      </Box>
    </>
  );
};

export default FeaturesSection;
