import { Suspense } from "react";
import PageHeading from "@/components/common/PageHeading";
import CashFlowChart from "@/components/dashboard/CashFlowChart";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import RecentExpenses from "@/components/dashboard/RecentExpenses";
import SummaryCard from "@/components/dashboard/SummaryCard";
import YearTabs from "@/components/dashboard/YearTabs";
import { Grid, GridCol, Group, Stack } from "@mantine/core";

const YEARS = [2026, 2027];

// Reads ?year= from the URL. searchParams is request data, so with
// cacheComponents it must be awaited inside a <Suspense> boundary.
const DashboardYearTabs = async ({
  searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) => {
  const { year: yearParam } = await searchParams;
  const parsedYear = Number(yearParam);
  const year = YEARS.includes(parsedYear) ? parsedYear : YEARS[0];

  return <YearTabs years={YEARS} value={year} />;
};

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

      <SummaryCard />

      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 8 }}>
          <IncomeExpenseChart />
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>
          <CashFlowChart />
        </GridCol>
      </Grid>

      <RecentExpenses />
    </Stack>
  );
};

export default DashboardPage;
