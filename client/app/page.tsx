import FeaturesSection from "@/components/home/sections/FeaturesSection";
import HeroBanner from "@/components/home/sections/HeroBanner";
import HomeLayout from "@/components/home/layout/HomeLayout";

const HomePage = () => {
  return (
    <HomeLayout>
      <HeroBanner />
      <FeaturesSection />
    </HomeLayout>
  );
};

export default HomePage;
