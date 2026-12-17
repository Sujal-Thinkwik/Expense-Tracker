"use client";

import { openConfirmModal } from "@/common/AppModal";
import { getErrorMessage } from "@/services/getErrorMessage";
import { useSetTwoFactorMutation, useSignOutOthersMutation } from "@/services/user.service";
import { useAppSelector } from "@/store";
import { Badge, Button, Group, List, Stack, Switch, Text, ThemeIcon } from "@mantine/core";
import {
  IoKeyOutline,
  IoLaptopOutline,
  IoLogOutOutline,
  IoMailOutline,
  IoShieldCheckmarkOutline,
  IoTimeOutline,
} from "react-icons/io5";
import { toast } from "sonner";
import SettingsSection from "../shared/SettingsSection";

const HOW_IT_WORKS = [
  {
    icon: IoTimeOutline,
    text: "You stay signed in on a device for up to 7 days, as long as you use it.",
  },
  {
    icon: IoKeyOutline,
    text: "Changing your password signs you out on every other device.",
  },
  {
    icon: IoLogOutOutline,
    text: "Logout (bottom of the sidebar) signs you out everywhere, including here.",
  },
];

/** Security tab: two-step verification, end other sessions, and how sign-in works. */
const SecurityPanel = () => {
  const [signOutOthers] = useSignOutOthersMutation();
  const [setTwoFactor, { isLoading: isSavingTwoFactor }] = useSetTwoFactorMutation();
  const user = useAppSelector((state) => state.app.auth.user);
  const twoFactorEnabled = !!user?.twoFactorEnabled;

  const confirmTwoFactor = (enabled: boolean) =>
    openConfirmModal({
      title: enabled ? "Turn on two-step verification?" : "Turn off two-step verification?",
      message: enabled
        ? `Each time you sign in, we'll email a 6-digit code to ${user?.email ?? "your email"}. You'll need it as well as your password.`
        : "You'll sign in with just your password. Anyone who learns it could get into your account.",
      confirmLabel: enabled ? "Turn on" : "Turn off",
      color: enabled ? "primary" : "red",
      onConfirm: async () => {
        try {
          const response = await setTwoFactor({ enabled }).unwrap();
          toast.success(response.message);
        } catch (error) {
          toast.error(getErrorMessage(error, "Could not update two-step verification"));
          throw error; // keep the dialog open
        }
      },
    });

  const confirmSignOutOthers = () =>
    openConfirmModal({
      title: "Sign out of other devices?",
      message:
        "Every other phone, tablet or browser signed in to your account will be signed out. You'll stay signed in here.",
      confirmLabel: "Sign out others",
      color: "red",
      onConfirm: async () => {
        try {
          const response = await signOutOthers().unwrap();
          toast.success(response.message);
        } catch (error) {
          toast.error(getErrorMessage(error, "Could not sign out other devices"));
          throw error; // keep the dialog open
        }
      },
    });

  return (
    <Stack gap="lg">
      <SettingsSection
        title="Two-step verification"
        description="Add a second check: a code sent to your email each time you sign in."
      >
        <Group justify="space-between" wrap="nowrap" align="center" gap="md">
          <Group gap="md" wrap="nowrap">
            <ThemeIcon
              size={44}
              radius="md"
              variant="light"
              color={twoFactorEnabled ? "green" : "gray"}
            >
              {twoFactorEnabled ? <IoShieldCheckmarkOutline size={22} /> : <IoMailOutline size={22} />}
            </ThemeIcon>
            <div>
              <Group gap="xs">
                <Text fw={600}>Email code at sign-in</Text>
                <Badge size="sm" variant="light" color={twoFactorEnabled ? "green" : "gray"}>
                  {twoFactorEnabled ? "On" : "Off"}
                </Badge>
              </Group>
              <Text fz="sm" c="dimmed">
                {twoFactorEnabled
                  ? `Codes go to ${user?.email}. Each code works once, for 5 minutes.`
                  : "Only your password is needed to sign in."}
              </Text>
            </div>
          </Group>
          <Switch
            size="md"
            checked={twoFactorEnabled}
            disabled={isSavingTwoFactor || !user}
            onChange={(event) => confirmTwoFactor(event.currentTarget.checked)}
            aria-label="Two-step verification"
          />
        </Group>
      </SettingsSection>

      <SettingsSection
        title="Signed-in devices"
        description="Lost a phone or used a shared computer? Sign out everywhere else."
      >
        <Group justify="space-between" wrap="nowrap" align="center" gap="md">
          <Group gap="md" wrap="nowrap">
            <ThemeIcon size={44} radius="md" variant="light" color="primary">
              <IoLaptopOutline size={22} />
            </ThemeIcon>
            <div>
              <Text fw={600}>This device</Text>
              <Text fz="sm" c="dimmed">
                Currently signed in
              </Text>
            </div>
          </Group>
          <Button variant="light" color="red" onClick={confirmSignOutOthers}>
            Sign out of other devices
          </Button>
        </Group>
      </SettingsSection>

      <SettingsSection title="How sign-in works" description="What keeps your account protected.">
        <List spacing="sm" center>
          {HOW_IT_WORKS.map(({ icon: Icon, text }) => (
            <List.Item
              key={text}
              icon={
                <ThemeIcon size={28} radius="xl" variant="light" color="gray">
                  <Icon size={15} />
                </ThemeIcon>
              }
            >
              <Text fz="sm">{text}</Text>
            </List.Item>
          ))}
        </List>
      </SettingsSection>
    </Stack>
  );
};

export default SecurityPanel;
