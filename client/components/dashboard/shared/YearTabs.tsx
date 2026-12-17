"use client";

import { SegmentedControl } from "@mantine/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DASHBOARD_YEARS, parseDashboardYear } from "../dashboardYear";

/** Year switcher that keeps the selected year in the URL (?year=2027). */
const YearTabs = () => {
  const router = useRouter();
  const pathname = usePathname();
  // Read in the browser: the app is a static export, so there's no server to read it.
  const year = parseDashboardYear(useSearchParams().get("year"));

  return (
    <SegmentedControl
      data={DASHBOARD_YEARS.map(String)}
      value={String(year)}
      onChange={(value) => router.replace(`${pathname}?year=${value}`, { scroll: false })}
      radius="xl"
      size="sm"
      color="primary"
      withItemsBorders={false}
      style={{ minWidth: 250 }}
    />
  );
};

export default YearTabs;
