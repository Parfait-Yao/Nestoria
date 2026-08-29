import { HeroSearch } from "@/components/home/hero-search";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { MoreThanProperty } from "@/components/home/more-than-property";
import { FeaturedListings } from "@/components/home/featured-listings";
import { HowItWorks } from "@/components/home/how-it-works";
import { TestimonialsSection } from "@/components/home/testimonials-section";

export default function Home() {
  return (
    <main>
      <HeroSearch />
      <WhyChooseUs />
      <MoreThanProperty />
      <FeaturedListings />
      <HowItWorks />
      <TestimonialsSection />
    </main>
  );
}
