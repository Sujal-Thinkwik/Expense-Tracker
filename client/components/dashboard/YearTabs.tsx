"use client";

import { SegmentedControl } from "@mantine/core";
import { usePathname, useRouter } from "next/navigation";

type YearTabsProps = {
  years: number[];
  value: number;
};

/** Year switcher that keeps the selected year in the URL (?year=2027). */
const YearTabs: React.FC<YearTabsProps> = ({ years, value }) => {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <SegmentedControl
      data={years.map(String)}
      value={String(value)}
      onChange={(year) => router.replace(`${pathname}?year=${year}`, { scroll: false })}
      radius="xl"
      size="sm"
      color="primary"
      withItemsBorders={false}
      style={{ minWidth: 250 }}
    />
  );
};

export default YearTabs;
