import PageSkeleton from "@/common/PageSkeleton";
import CategoryManager from "@/components/category/CategoryManager";
import { Suspense } from "react";

const CategoryPage = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CategoryManager />
    </Suspense>
  );
};

export default CategoryPage;
