import PageSkeleton from "@/common/PageSkeleton";
import CategoryPage from "@/components/category/CategoryPage";
import { Suspense } from "react";

const Category = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CategoryPage />
    </Suspense>
  );
};

export default Category;
