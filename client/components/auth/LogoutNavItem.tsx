"use client";

import { NavLink, Tooltip } from "@mantine/core";
import { useRouter } from "next/navigation";
import { IoLogOutOutline } from "react-icons/io5";
import { confirmLogout } from "./confirmLogout";

type LogoutNavItemProps = {
  /** Icon-only sidebar. */
  mini?: boolean;
  /** Called before the confirm dialog opens, e.g. to close the mobile menu. */
  onOpen?: () => void;
};

/** "Logout" item for the sidebar, with a confirm dialog. */
const LogoutNavItem: React.FC<LogoutNavItemProps> = ({ mini = false, onOpen }) => {
  const router = useRouter();

  const handleClick = () => {
    onOpen?.();
    confirmLogout(router);
  };

  return (
    <Tooltip label="Logout" position="right" withArrow disabled={!mini}>
      <NavLink
        component="button"
        type="button"
        label={mini ? undefined : "Logout"}
        aria-label="Logout"
        leftSection={<IoLogOutOutline size={mini ? 20 : 18} />}
        onClick={handleClick}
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
