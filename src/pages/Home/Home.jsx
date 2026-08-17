import Hero from "../../components/sections/Hero";
import StatsStrip from "../../components/sections/StatsStrip";
import AboutSection from "../../components/sections/AboutSection";
import ServicesGrid from "../../components/sections/ServicesGrid";
import GalleryPreview from "../../components/sections/GalleryPreview";
import PricingTeaser from "../../components/sections/PricingTeaser";
import Testimonials from "../../components/sections/Testimonials";
import FAQSection from "../../components/sections/FAQSection";
import FinalCTA from "../../components/sections/FinalCTA";

export default function Home() {
  return (
    <>
      <Hero
        titleLines={["On raconte", "des histoires"]}
        titleAccent="en lumière."
        description="Studio de photographie à Abidjan — shootings studio, streetwear et événements. Chaque séance est pensée comme une image qu'on n'oublie pas."
        image="https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=1600&q=80"
        imageCaption="Séance studio — Abidjan"
      />
      <StatsStrip />
      <AboutSection />
      <ServicesGrid />
      <GalleryPreview />
      <PricingTeaser />
      <Testimonials />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
