import {
  ActionIcon,
  Avatar,
  Button,
  Flex,
  Group,
  Indicator,
  TextInput,
} from "@mantine/core";
import { IoAddCircleOutline, IoNotificationsOutline, IoSearch } from "react-icons/io5";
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
        >
          Add money
        </Button>
        <Indicator color="orange" size={8} offset={6} processing>
          <ActionIcon
            size="xl"
            variant="subtle"
            color="gray"
            radius="xl"
            aria-label="Notifications"
          >
            <IoNotificationsOutline size={22} />
          </ActionIcon>
        </Indicator>
        <Avatar color="primary">{initials}</Avatar>
      </Group>
    </Flex>
  );
};

export default WebHeader;
