import PageSkeleton from "@/common/PageSkeleton";
import RecurringManager from "@/components/amount-management/RecurringManager";
import { Suspense } from "react";

const AmountManagementPage = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RecurringManager />
    </Suspense>
  );
};

export default AmountManagementPage;
