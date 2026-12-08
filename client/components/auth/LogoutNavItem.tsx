"use client";

import { useLogoutMutation } from "@/services/auth.service";
import { apiService } from "@/services/api.service";
import { useAppDispatch } from "@/store";
import { SET_AUTH_TOKEN, SET_AUTH_USER } from "@/store/app/auth.slice";
import { Button, Group, Modal, NavLink, Text, ThemeIcon, Tooltip } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { IoLogOutOutline } from "react-icons/io5";
import { toast } from "sonner";

type LogoutNavItemProps = {
  /** Icon-only sidebar. */
  mini?: boolean;
  /** Called before the confirm dialog opens, e.g. to close the mobile menu. */
  onOpen?: () => void;
};

/** "Logout" item for the sidebar, with a confirm dialog. */
const LogoutNavItem: React.FC<LogoutNavItemProps> = ({ mini = false, onOpen }) => {
  const [opened, { open, close }] = useDisclosure(false);
  const [logout, { isLoading }] = useLogoutMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();
  // Set once logged out; we navigate only after the dialog has fully closed.
  const leaveAfterClose = useRef(false);

  const handleLogout = async () => {
    try {
      const response = await logout().unwrap();
      toast.success(response.message);
    } catch {
      // Even if the server call fails (e.g. the session already expired),
      // still sign out on this device.
      toast.success("Logged out");
    }

    // Clear the saved user and token, and any cached data from this account.
    dispatch(SET_AUTH_USER(null));
    dispatch(SET_AUTH_TOKEN({ access: "", refresh: "", expires: "" }));
    dispatch(apiService.util.resetApiState());

    // Don't navigate yet: Next.js keeps this layout mounted but hidden, and
    // hiding it mid-animation would freeze the dialog's backdrop over the
    // sidebar. onExitTransitionEnd below navigates once it has closed.
    leaveAfterClose.current = true;
    close();
  };

  const handleExited = () => {
    if (!leaveAfterClose.current) return;
    leaveAfterClose.current = false;
    router.replace("/signin");
  };

  return (
    <>
      <Tooltip label="Logout" position="right" withArrow disabled={!mini}>
        <NavLink
          component="button"
          type="button"
          label={mini ? undefined : "Logout"}
          aria-label="Logout"
          leftSection={<IoLogOutOutline size={mini ? 20 : 18} />}
          onClick={() => {
            onOpen?.();
            open();
          }}
          color="red"
          c="red.7"
          fw={600}
          style={{ borderRadius: "10px" }}
          styles={
            mini
              ? {
                  root: { justifyContent: "center" },
                  section: { marginInlineEnd: 0 },
                  body: { display: "none" },
                }
              : undefined
          }
        />
      </Tooltip>

      <Modal
        opened={opened}
        onClose={close}
        centered
        radius="lg"
        withCloseButton={false}
        size="sm"
        closeOnClickOutside={!isLoading}
        closeOnEscape={!isLoading}
        onExitTransitionEnd={handleExited}
      >
        <Group justify="center" mt="sm">
          <ThemeIcon size={56} radius="xl" variant="light" color="red">
            <IoLogOutOutline size={28} />
          </ThemeIcon>
        </Group>
        <Text fw={700} fz="lg" ta="center" mt="md">
          Log out?
        </Text>
        <Text fz="sm" c="dimmed" ta="center" mt={4}>
          You will need to sign in again to access your account.
        </Text>
        <Group grow mt="xl">
          <Button variant="default" onClick={close} disabled={isLoading}>
            Cancel
          </Button>
          <Button color="red" onClick={handleLogout} loading={isLoading}>
            Log out
          </Button>
        </Group>
      </Modal>
    </>
  );
};

export default LogoutNavItem;
