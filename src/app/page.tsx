import { AboutSection } from "@/components/AboutSection";
import { AnalysisWorkspace } from "@/components/AnalysisWorkspace";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-navy-900">
      <Header />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <AnalysisWorkspace />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
}
