import PageSkeleton from "@/common/PageSkeleton";
import SettingsPage from "@/components/settings/SettingsPage";
import { Suspense } from "react";

const Settings = () => (
  <Suspense fallback={<PageSkeleton />}>
    <SettingsPage />
  </Suspense>
);

export default Settings;
