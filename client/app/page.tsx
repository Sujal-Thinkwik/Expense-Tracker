import FeaturesSection from "@/components/home/FeaturesSection";
import HeroBanner from "@/components/home/HeroBanner";
import HomeLayout from "@/components/home/HomeLayout";

const HomePage = () => {
  return (
    <HomeLayout>
      <HeroBanner />
      <FeaturesSection />
    </HomeLayout>
  );
};

export default HomePage;
