"use client";

import { getErrorMessage } from "@/services/getErrorMessage";
import { useGetDashboardQuery } from "@/services/dashboard.service";
import { Alert, Grid, GridCol, Stack } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { parseDashboardYear } from "./dashboardYear";
import IncomeExpenseChart from "./charts/IncomeExpenseChart";
import RecentExpenses from "./recent/RecentExpenses";
import SpendingByCategoryChart from "./charts/SpendingByCategoryChart";
import SummaryCard from "./summary/SummaryCard";

/** Loads GET /dashboard once for the year (?year= in the URL) and hands each part its data. */
const DashboardContent = () => {
  const year = parseDashboardYear(useSearchParams().get("year"));
  const { data, isLoading, error } = useGetDashboardQuery(year);

  if (error) {
    return (
      <Alert color="red" variant="light">
        {getErrorMessage(error, "Could not load the dashboard")}
      </Alert>
    );
  }

  return (
    <Stack gap="lg">
      <SummaryCard summary={data?.summary} loading={isLoading} />

      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 8 }}>
          <IncomeExpenseChart
            monthly={data?.monthly}
            thisMonth={data?.thisMonth}
            loading={isLoading}
          />
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>
          <SpendingByCategoryChart byCategory={data?.byCategory} year={data?.year} loading={isLoading} />
        </GridCol>
      </Grid>

      <RecentExpenses rows={data?.recent} loading={isLoading} />
    </Stack>
  );
};

export default DashboardContent;
