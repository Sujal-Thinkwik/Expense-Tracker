"use client";

import { confirmLogout } from "@/components/auth/logout/confirmLogout";
import {
  ActionIcon,
  Avatar,
  Box,
  Flex,
  Group,
  Menu,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import {
  IoChevronDown,
  IoKeyOutline,
  IoLogOutOutline,
  IoPersonOutline,
} from "react-icons/io5";
import { LuCompass } from "react-icons/lu";
import { useAppSelector } from "@/store";
import { useMounted } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import NavSearch from "./NavSearch";

type WebHeaderProps = {
  onStartTour: () => void;
};

const WebHeader = ({ onStartTour }: WebHeaderProps) => {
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
      <NavSearch />
      <Group gap="md" align="center" wrap="nowrap" ml="auto">
        <Tooltip label="Replay app walkthrough" withArrow position="bottom">
          <ActionIcon
            variant="default"
            color="gray"
            size="lg"
            radius="md"
            aria-label="Replay app walkthrough"
            onClick={onStartTour}
            data-tour="tour-button"
          >
            <LuCompass size={18} />
          </ActionIcon>
        </Tooltip>
        {/* Avatar opens the user menu. */}
        <Menu
          position="bottom-end"
          width={300}
          radius="md"
          shadow="md"
          withinPortal
          withArrow
          arrowSize={8}
        >
          <Menu.Target>
            <UnstyledButton data-tour="user-menu" aria-label="Open user menu">
              <Group gap="sm" wrap="nowrap">
                <Avatar color="primary">{initials}</Avatar>
                <IoChevronDown size={14} color="var(--mantine-color-dimmed)" />
              </Group>
            </UnstyledButton>
          </Menu.Target>

          <Menu.Dropdown>
            {userInfo && (
              <>
                <Box p="md">
                  <Group gap="md" wrap="nowrap">
                    <Avatar color="primary" radius="xl">
                      {initials}
                    </Avatar>
                    <Box style={{ minWidth: 0 }}>
                      <Text fz="sm" fw={700} lh={1.3} truncate="end">
                        {userInfo.firstName} {userInfo.lastName}
                      </Text>
                      <Text fz="xs" c="dimmed" lh={1.3} truncate="end">
                        {userInfo.email}
                      </Text>
                    </Box>
                  </Group>
                </Box>
                <Menu.Divider />
              </>
            )}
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
