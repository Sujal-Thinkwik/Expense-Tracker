import PageHeading from "@/components/common/PageHeading";

const AmountManagementPage = () => {
  return (
    <>
      <PageHeading
        title="Amount Management"
        description="Add money and record your expenses."
        breadcrumbs={[{ label: "Amount Management" }]}
      />
    </>
  );
};

export default AmountManagementPage;
