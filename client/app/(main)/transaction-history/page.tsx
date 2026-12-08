import PageSkeleton from "@/common/PageSkeleton";
import TransactionHistory from "@/components/transaction/TransactionHistory";
import { Suspense } from "react";

const TransactionHistoryPage = () => (
  <Suspense fallback={<PageSkeleton />}>
    <TransactionHistory />
  </Suspense>
);

export default TransactionHistoryPage;
