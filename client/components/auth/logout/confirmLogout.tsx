"use client";

import { openConfirmModal } from "@/common/AppModal";
import { apiService } from "@/services/api.service";
import { authApi } from "@/services/auth.service";
import { store } from "@/store";
import { SET_AUTH_TOKEN, SET_AUTH_USER } from "@/store/app/auth.slice";
import { ThemeIcon } from "@mantine/core";
import type { useRouter } from "next/navigation";
import { IoLogOutOutline } from "react-icons/io5";
import { toast } from "sonner";

type Router = ReturnType<typeof useRouter>;

/** Signs out on the server, clears this device, and goes to the sign-in page. */
const logout = async (router: Router) => {
  try {
    const response = await store.dispatch(authApi.endpoints.logout.initiate()).unwrap();
    toast.success(response.message);
  } catch {
    // Even if the server call fails (e.g. the session already expired),
    // still sign out on this device.
    toast.success("Logged out");
  }

  // Clear the saved user and token, and any cached data from this account.
  store.dispatch(SET_AUTH_USER(null));
  store.dispatch(SET_AUTH_TOKEN({ access: "", refresh: "", expires: "" }));
  store.dispatch(apiService.util.resetApiState());
  router.replace("/signin");
};

/** "Log out?" dialog, used by the sidebar and the header's user menu. */
export const confirmLogout = (router: Router) =>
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
    onConfirm: () => logout(router),
  });
