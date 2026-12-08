"use client";

import { openTransactionForm } from "@/components/transaction/form/TransactionForm";
import { Avatar, Box, Button, Flex, Group, Text, TextInput } from "@mantine/core";
import { IoAddCircleOutline, IoSearch } from "react-icons/io5";
import { useAppSelector } from "@/store";
import { useMounted } from "@mantine/hooks";

const WebHeader = () => {
  // The user comes from redux-persist (localStorage), which only exists in the
  // browser. Wait until mounted so the first client render matches the server.
  const mounted = useMounted();
  const storedUser = useAppSelector((state) => state.app.auth.user);
  const userInfo = mounted ? storedUser : null;
  const initials = userInfo
    ? `${userInfo.firstName.charAt(0)}${userInfo.lastName.charAt(0)}`
    : "GU";
  return (
    <Flex w="100%" h="100%" align="center" justify="space-between" gap={4}>
      {/* Search and "Add money" only fit on larger screens. */}
      <TextInput
        visibleFrom="md"
        placeholder="Search..."
        w={350}
        variant="filled"
        size="md"
        leftSection={<IoSearch size="18px"  />}
      />
      <Group gap="md" align="center" wrap="nowrap" ml="auto">
        <Button
          visibleFrom="md"
          variant="outline"
          radius="md"
          leftSection={<IoAddCircleOutline size={18} />}
          // "Add money" = record a credit; opens the same form as Transaction History.
          onClick={() => openTransactionForm("CREDIT")}
        >
          Add money
        </Button>
        <Group gap="sm" wrap="nowrap">
          <Avatar color="primary">{initials}</Avatar>
          {/* Name and email next to the avatar; hidden on phones to save space. */}
          {userInfo && (
            <Box visibleFrom="sm" maw={180}>
              <Text fz="sm" fw={700} lh={1.3} truncate="end">
                {userInfo.firstName} {userInfo.lastName}
              </Text>
              <Text fz="xs" c="dimmed" lh={1.3} truncate="end">
                {userInfo.email}
              </Text>
            </Box>
          )}
        </Group>
      </Group>
    </Flex>
  );
};

export default WebHeader;
