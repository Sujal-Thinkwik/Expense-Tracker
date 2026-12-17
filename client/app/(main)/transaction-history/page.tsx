import PageSkeleton from "@/common/PageSkeleton";
import TransactionHistoryPage from "@/components/transaction-history/TransactionHistoryPage";
import { Suspense } from "react";

const TransactionHistory = () => (
  <Suspense fallback={<PageSkeleton />}>
    <TransactionHistoryPage />
  </Suspense>
);

export default TransactionHistory;
