import PageHeading from "@/components/common/PageHeading";
import CashFlowChart from "@/components/dashboard/CashFlowChart";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import RecentExpenses from "@/components/dashboard/RecentExpenses";
import SummaryCard from "@/components/dashboard/SummaryCard";
import { Grid, GridCol, Stack } from "@mantine/core";

const DashboardPage = () => {
  return (
    <Stack gap="lg">
      <PageHeading
        title="Dashboard"
        description="An overview of your income, expenses and balance."
        breadcrumbs={[]}
      />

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
