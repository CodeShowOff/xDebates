import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import LiveDebatesSection from "@/components/home/LiveDebatesSection";
import LeaderboardSection from "@/components/home/LeaderboardSection";
import { SEO } from "@/components/SEO";

export default function Home() {
  return (
    <main className="overflow-hidden">
      <SEO
        title="xDebates | Structured Online Debate Platform"
        description="xDebates is an evidence-led online debate platform combining structured argument analysis with community-driven discourse."
        canonicalUrl="/"
      />
      <HeroSection />
      <HowItWorksSection />
      <LiveDebatesSection />
      <LeaderboardSection />
    </main>
  );
}
