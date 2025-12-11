import { MarketingNav } from "@/components/nav/MarketingNav";
import { Hero } from "@/components/marketing/Hero";
import { WhatIs } from "@/components/marketing/WhatIs";
import { Problem } from "@/components/marketing/Problem";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { DemoSection } from "@/components/marketing/DemoSection";
import { Footer } from "@/components/marketing/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <MarketingNav />
      
      <main>
        <Hero />
        <WhatIs />
        <Problem />
        <HowItWorks />
        <DemoSection />
      </main>

      <Footer />
    </div>
  );
}
