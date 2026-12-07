import PageHeading from "@/components/common/PageHeading";

const TransactionHistoryPage = () => {
  return (
    <>
      <PageHeading
        title="Transaction History"
        description="Browse and filter all your past transactions."
        breadcrumbs={[{ label: "Transaction History" }]}
      />
    </>
  );
};

export default TransactionHistoryPage;
