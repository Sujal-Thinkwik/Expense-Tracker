"use client";

import {
  Button,
  Center,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoAlertCircleOutline, IoArrowBack } from "react-icons/io5";

type ErrorStateProps = {
  title: string;
  message: string;
  /** Shows a "Try again" button when given (error boundaries pass `retry`). */
  onRetry?: () => void;
  /** Where the secondary button goes. */
  homeHref?: string;
  homeLabel?: string;
};

/** Full-area message used by app/error.tsx, app/(main)/error.tsx and app/not-found.tsx. */
const ErrorState: React.FC<ErrorStateProps> = ({
  title,
  message,
  onRetry,
  homeHref = "/",
  homeLabel = "Go to home",
}) => {
  const router = useRouter();

  // Back to the previous page in this tab. If the page was opened directly
  // (no earlier page in the tab's history), go to homeHref instead.
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else router.push(homeHref);
  };

  return (
    <Center mih="100vh" p="lg" w="100%">
      <Stack align="center" gap="sm" maw={420} ta="center">
        <ThemeIcon size={56} radius="xl" variant="light" color="red">
          <IoAlertCircleOutline size={30} />
        </ThemeIcon>
        <Title order={3}>{title}</Title>
        <Text c="dimmed">{message}</Text>
        <Group mt="sm" justify="center">
          <Button
            variant="default"
            leftSection={<IoArrowBack />}
            onClick={goBack}
          >
            Go back
          </Button>
          {onRetry && <Button onClick={onRetry}>Try again</Button>}
          <Button
            component={Link}
            href={homeHref}
            variant={onRetry ? "default" : "filled"}
          >
            {homeLabel}
          </Button>
        </Group>
      </Stack>
    </Center>
  );
};

export default ErrorState;
