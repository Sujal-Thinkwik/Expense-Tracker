"use client";

import PageHeading from "@/common/PageHeading";
import { useAppSelector } from "@/store";
import { Skeleton, Tabs } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { useRouter, useSearchParams } from "next/navigation";
import { IoKeyOutline, IoPersonOutline, IoShieldCheckmarkOutline } from "react-icons/io5";
import ChangePasswordForm from "./password/ChangePasswordForm";
import ProfileForm from "./profile/ProfileForm";
import SecurityPanel from "./security/SecurityPanel";
import SettingsSection from "./shared/SettingsSection";

const TABS = ["profile", "password", "security"] as const;
type SettingsTab = (typeof TABS)[number];

const isTab = (value: string | null): value is SettingsTab => TABS.includes(value as SettingsTab);

/** Settings: Profile, Change password and Security tabs. The open tab is ?tab= in the URL. */
const SettingsPage = () => {
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const tab: SettingsTab = isTab(tabParam) ? tabParam : "profile";

  // The user is restored from localStorage, which only exists in the browser,
  // so wait until mounted (same as the header) to avoid a hydration mismatch.
  const mounted = useMounted();
  const user = useAppSelector((state) => state.app.auth.user);

  return (
    <>
      <PageHeading
        title="Settings"
        description="Manage your profile and account security."
        breadcrumbs={[{ label: "Settings" }]}
      />

      <Tabs
        value={tab}
        // Keep the URL in step, so the header menu (and links) can open a tab.
        onChange={(value) => isTab(value) && router.replace(`/settings?tab=${value}`, { scroll: false })}
        variant="pills" radius="md" mt="lg">
        <Tabs.List mb="lg">
          <Tabs.Tab value="profile" leftSection={<IoPersonOutline size={16} />}>
            Profile
          </Tabs.Tab>
          <Tabs.Tab value="password" leftSection={<IoKeyOutline size={16} />}>
            Change password
          </Tabs.Tab>
          <Tabs.Tab value="security" leftSection={<IoShieldCheckmarkOutline size={16} />}>
            Security
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="profile">
          <SettingsSection
            title="Profile"
            description="Your name as it appears across the app."
            illustration="/illustrations/profile.svg"
          >
            {mounted && user ? (
              // key: start the form fresh if a different user signs in.
              <ProfileForm key={user.id} user={user} />
            ) : (
              <Skeleton h={220} radius="md" />
            )}
          </SettingsSection>
        </Tabs.Panel>

        <Tabs.Panel value="password">
          <SettingsSection
            title="Change password"
            description="Use a strong password you don't use anywhere else."
            illustration="/illustrations/password.svg"
          >
            <ChangePasswordForm />
          </SettingsSection>
        </Tabs.Panel>

        <Tabs.Panel value="security">
          <SecurityPanel />
        </Tabs.Panel>
      </Tabs>
    </>
  );
};

export default SettingsPage;
