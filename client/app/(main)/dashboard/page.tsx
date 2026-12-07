import PageHeading from "@/components/common/PageHeading";
import SummaryCard from "@/components/dashboard/SummaryCard";
import { Stack } from "@mantine/core";

const page = () => {
  return (
    <>
      <PageHeading title="Dashboard" description="Welcome to your dashboard" />
      <SummaryCard />
    </>
  );
};

export default page;
