"use client";

import { openConfirmModal } from "@/common/AppModal";
import PageHeading from "@/common/PageHeading";
import { useDeleteBudgetMutation, useGetBudgetsQuery } from "@/services/budget.service";
import { getErrorMessage } from "@/services/getErrorMessage";
import { Alert, Button, Card, Divider, Group, SimpleGrid, Skeleton, Stack, Text } from "@mantine/core";
import { useCallback, useMemo, useState } from "react";
import { IoAdd, IoPieChartOutline } from "react-icons/io5";
import { toast } from "sonner";
import BudgetCard from "./list/BudgetCard";
import { openBudgetForm } from "./form/BudgetForm";
import BudgetSummary from "./summary/BudgetSummary";
import type { Budget } from "./budget.types";
import MonthSwitcher from "./shared/MonthSwitcher";

/** Budgets page: monthly totals, then one card per category budget. */
const BudgetsPage = () => {
  // null = "this month"; the server decides what that is and sends it back.
  const [month, setMonth] = useState<string | null>(null);
  const { data, isLoading, isFetching, error } = useGetBudgetsQuery(month ?? undefined);
  const [deleteBudget] = useDeleteBudgetMutation();

  const budgets = useMemo(() => data?.budgets ?? [], [data]);
  const usedCategoryIds = useMemo(() => budgets.map((b) => b.category.id), [budgets]);

  const openAdd = () => openBudgetForm(usedCategoryIds);

  // Stable callbacks so the memoised cards don't re-render.
  const edit = useCallback((budget: Budget) => openBudgetForm(usedCategoryIds, budget), [usedCategoryIds]);
  const remove = useCallback(
    (budget: Budget) =>
      openConfirmModal({
        title: "Delete budget",
        message: (
          <>
            Delete the budget for <b>{budget.category.name}</b>? Your transactions stay as they are.
          </>
        ),
        confirmLabel: "Delete",
        color: "red",
        onConfirm: async () => {
          try {
            const response = await deleteBudget(budget.id).unwrap();
            toast.success(response.message);
          } catch (err) {
            toast.error(getErrorMessage(err, "Could not delete the budget"));
            throw err; // keep the dialog open
          }
        },
      }),
    [deleteBudget],
  );

  const renderCards = () => {
    if (error) {
      return (
        <Alert color="red" variant="light">
          {getErrorMessage(error, "Could not load budgets")}
        </Alert>
      );
    }
    if (isLoading) {
      return (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} h={190} radius="lg" />
          ))}
        </SimpleGrid>
      );
    }
    if (budgets.length === 0) {
      return (
        <Card radius="lg" padding="xl">
          <Stack align="center" gap="xs" py={30}>
            <IoPieChartOutline size={40} color="var(--mantine-color-gray-5)" />
            <Text fw={600}>No budgets yet</Text>
            <Text fz="sm" c="dimmed" ta="center" maw={360}>
              Set a monthly limit for categories like Food or Travel, and see how much is left.
            </Text>
            <Button variant="light" mt="xs" onClick={openAdd}>
              Add budget
            </Button>
          </Stack>
        </Card>
      );
    }
    return (
      <SimpleGrid
        cols={{ base: 1, sm: 2, lg: 3 }}
        spacing="lg"
        style={{ opacity: isFetching ? 0.6 : 1, transition: "opacity 150ms" }}
      >
        {budgets.map((budget) => (
          <BudgetCard key={budget.id} budget={budget} onEdit={edit} onDelete={remove} />
        ))}
      </SimpleGrid>
    );
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <PageHeading
          title="Budgets"
          description="Set a monthly limit for each category and track what's left."
          breadcrumbs={[{ label: "Budgets" }]}
        />
        <Group gap="md">
          <MonthSwitcher month={data?.month} onChange={setMonth} />
          <Button leftSection={<IoAdd size={18} />} radius="md" onClick={openAdd}>
            Add budget
          </Button>
        </Group>
      </Group>

      <BudgetSummary totals={data?.totals} loading={isLoading} />
    <Divider my="lg" />
      {renderCards()}
    </Stack>
  );
};

export default BudgetsPage;
