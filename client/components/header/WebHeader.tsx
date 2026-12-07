import { Avatar, Flex, Group, Text, TextInput } from "@mantine/core";
import Logo from "../common/Logo";
import { IoSearch } from "react-icons/io5";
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
    <Flex
      w="100%"
      h="100%"
      align="center"
      justify="space-between"
      gap={4}
      visibleFrom="md"
    >
      <TextInput
        placeholder="Search..."
        w={300}
        leftSection={<IoSearch size="1rem" />}
      />
      <Group gap="xs" align="center">
        <Avatar color="primary">{initials}</Avatar>
        <Text>{userInfo?.firstName} {userInfo?.lastName}</Text>
      </Group>
    </Flex>
  );
};

export default WebHeader;
