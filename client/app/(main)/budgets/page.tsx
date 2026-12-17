import PageSkeleton from "@/common/PageSkeleton";
import BudgetsPage from "@/components/budgets/BudgetsPage";
import { Suspense } from "react";

const Budgets = () => (
  <Suspense fallback={<PageSkeleton />}>
    <BudgetsPage />
  </Suspense>
);

export default Budgets;
