"use client";

import { openConfirmModal } from "@/common/AppModal";
import { apiService } from "@/services/api.service";
import { useLogoutMutation } from "@/services/auth.service";
import { useAppDispatch } from "@/store";
import { SET_AUTH_TOKEN, SET_AUTH_USER } from "@/store/app/auth.slice";
import { NavLink, ThemeIcon, Tooltip } from "@mantine/core";
import { useRouter } from "next/navigation";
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
  const [logout] = useLogoutMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();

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
    router.replace("/signin");
  };

  const confirmLogout = () => {
    onOpen?.();
    openConfirmModal({
      icon: (
        <ThemeIcon size={56} radius="xl" variant="light" color="red">
          <IoLogOutOutline size={28} />
        </ThemeIcon>
      ),
      title: "Log out?",
      message: "You will need to sign in again to access your account.",
      confirmLabel: "Log out",
      color: "red",
      onConfirm: handleLogout,
    });
  };

  return (
    <Tooltip label="Logout" position="right" withArrow disabled={!mini}>
      <NavLink
        component="button"
        type="button"
        label={mini ? undefined : "Logout"}
        aria-label="Logout"
        leftSection={<IoLogOutOutline size={mini ? 20 : 18} />}
        onClick={confirmLogout}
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
  );
};

export default LogoutNavItem;
