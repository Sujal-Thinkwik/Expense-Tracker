import { Suspense } from "react";
import PageHeading from "@/common/PageHeading";
import DashboardContent from "@/components/dashboard/DashboardContent";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import RecentExpenses from "@/components/dashboard/RecentExpenses";
import SpendingByCategoryChart from "@/components/dashboard/SpendingByCategoryChart";
import SummaryCard from "@/components/dashboard/SummaryCard";
import YearTabs from "@/components/dashboard/YearTabs";
import { Grid, GridCol, Group, Stack } from "@mantine/core";

const YEARS = [2026, 2027];

type SearchParams = Pick<PageProps<"/dashboard">, "searchParams">;

/** The ?year= from the URL, if it's one of the tabs; otherwise the first tab. */
const readYear = async (searchParams: SearchParams["searchParams"]) => {
  const { year } = await searchParams;
  const parsed = Number(year);
  return YEARS.includes(parsed) ? parsed : YEARS[0];
};

const DashboardYearTabs = async ({ searchParams }: SearchParams) => (
  <YearTabs years={YEARS} value={await readYear(searchParams)} />
);

const DashboardBody = async ({ searchParams }: SearchParams) => (
  <DashboardContent year={await readYear(searchParams)} />
);

/** Shown while the year is read from the URL. */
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

const DashboardPage = ({ searchParams }: PageProps<"/dashboard">) => {
  return (
    <Stack gap="lg">
      <Group w="100%" justify="space-between" align="center">
        <PageHeading
          title="Dashboard"
          description="An overview of your income, expenses and balance."
          breadcrumbs={[]}
        />
        <Suspense fallback={<YearTabs years={YEARS} value={YEARS[0]} />}>
          <DashboardYearTabs searchParams={searchParams} />
        </Suspense>
      </Group>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardBody searchParams={searchParams} />
      </Suspense>
    </Stack>
  );
};

export default DashboardPage;
