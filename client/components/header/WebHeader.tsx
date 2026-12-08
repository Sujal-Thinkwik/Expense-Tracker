"use client";

import { openTransactionForm } from "@/components/transaction/form/TransactionForm";
import { confirmLogout } from "@/components/auth/confirmLogout";
import {
  Avatar,
  Box,
  Button,
  Flex,
  Group,
  Menu,
  Text,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import {
  IoAddCircleOutline,
  IoChevronDown,
  IoKeyOutline,
  IoLogOutOutline,
  IoPersonOutline,
  IoSearch,
} from "react-icons/io5";
import { useAppSelector } from "@/store";
import { useMounted } from "@mantine/hooks";
import { useRouter } from "next/navigation";

const WebHeader = () => {
  // The user comes from redux-persist (localStorage), which only exists in the
  // browser. Wait until mounted so the first client render matches the server.
  const mounted = useMounted();
  const router = useRouter();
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
        leftSection={<IoSearch size="18px" />}
      />
      <Group gap="md" align="center" wrap="nowrap" ml="auto">
        {/* <Button
          visibleFrom="md"
          variant="outline"
          radius="md"
          leftSection={<IoAddCircleOutline size={18} />}
          // "Add money" = record a credit; opens the same form as Transaction History.
          onClick={() => openTransactionForm("CREDIT")}
        >
          Add money
        </Button> */}
        {/* Avatar + name opens the user menu. */}
        <Menu
          position="bottom-end"
          width={200}
          radius="md"
          shadow="md"
          withinPortal
          withArrow
          arrowSize={8}
        >
          <Menu.Target>
            <UnstyledButton aria-label="Open user menu">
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
                <IoChevronDown size={14} color="var(--mantine-color-dimmed)" />
              </Group>
            </UnstyledButton>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Item
              leftSection={<IoPersonOutline size={16} />}
              onClick={() => router.push("/settings?tab=profile")}
            >
              Profile
            </Menu.Item>
            <Menu.Item
              leftSection={<IoKeyOutline size={16} />}
              onClick={() => router.push("/settings?tab=password")}
            >
              Change password
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item
              color="red"
              leftSection={<IoLogOutOutline size={16} />}
              onClick={() => confirmLogout(router)}
            >
              Logout
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>
    </Flex>
  );
};

export default WebHeader;
