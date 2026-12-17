import { Suspense } from "react";
import PageHeading from "@/common/PageHeading";
import DashboardContent from "@/components/dashboard/DashboardContent";
import IncomeExpenseChart from "@/components/dashboard/charts/IncomeExpenseChart";
import RecentExpenses from "@/components/dashboard/recent/RecentExpenses";
import SpendingByCategoryChart from "@/components/dashboard/charts/SpendingByCategoryChart";
import SummaryCard from "@/components/dashboard/summary/SummaryCard";
import YearTabs from "@/components/dashboard/shared/YearTabs";
import { Grid, GridCol, Group, Skeleton, Stack } from "@mantine/core";

/** Shown until the browser has read ?year= from the URL. */
const DashboardSkeleton = () => (
  <Stack gap="lg">
    <SummaryCard loading />
    <Grid gap="lg">
      <GridCol span={{ base: 12, lg: 8 }}>
        <IncomeExpenseChart loading />
      </GridCol>
      <GridCol span={{ base: 12, lg: 4 }}>
        <SpendingByCategoryChart loading />
      </GridCol>
    </Grid>
    <RecentExpenses loading />
  </Stack>
);

// The app is a static export (output: "export"), so the page can't read
// searchParams on the server; YearTabs and DashboardContent read ?year= in the browser.
const DashboardPage = () => {
  return (
    <Stack gap="lg">
      <Group w="100%" justify="space-between" align="center">
        <PageHeading
          title="Dashboard"
          description="An overview of your income, expenses and balance."
          breadcrumbs={[]}
        />
        <Suspense fallback={<Skeleton h={36} w={250} radius="xl" />}>
          <YearTabs />
        </Suspense>
      </Group>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </Stack>
  );
};

export default DashboardPage;
