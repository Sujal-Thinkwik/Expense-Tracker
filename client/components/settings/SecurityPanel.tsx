"use client";

import { openConfirmModal } from "@/common/AppModal";
import { getErrorMessage } from "@/services/getErrorMessage";
import { useSignOutOthersMutation } from "@/services/user.service";
import { Button, Group, List, Stack, Text, ThemeIcon } from "@mantine/core";
import {
  IoKeyOutline,
  IoLaptopOutline,
  IoLogOutOutline,
  IoTimeOutline,
} from "react-icons/io5";
import { toast } from "sonner";
import SettingsSection from "./SettingsSection";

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

/** Security tab: end other sessions, and how sign-in works. */
const SecurityPanel = () => {
  const [signOutOthers] = useSignOutOthersMutation();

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
