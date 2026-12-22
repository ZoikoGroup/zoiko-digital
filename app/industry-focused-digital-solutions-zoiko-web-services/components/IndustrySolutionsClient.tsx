"use client";

import { useState } from "react";
import HeroSection from "./HeroSection";
import HowWeWorkSection from "./HowWeWorkSection";
import IndustryDeepDivesSection from "./IndustryDeepDivesSection";
import IndustryDirectorySection from "./IndustryDirectorySection";
import IndustryFaqSection from "./IndustryFaqSection";
import KeepExploringSection from "./KeepExploringSection";
import ProjectInquirySection from "./ProjectInquirySection";

export default function IndustrySolutionsClient() {
  const [selectedIndustry, setSelectedIndustry] = useState("");

  const handleDiscussSector = (industryValue: string) => {
    setSelectedIndustry(industryValue);
    const inquiryEl = document.getElementById("project-inquiry");
    if (inquiryEl) {
      inquiryEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <main className="w-full overflow-x-clip bg-white">
      <HeroSection />
      <IndustryDirectorySection />
      <IndustryDeepDivesSection onDiscussSector={handleDiscussSector} />
      <HowWeWorkSection />
      <KeepExploringSection />
      <IndustryFaqSection />
      <ProjectInquirySection
        industry={selectedIndustry}
        onIndustryChange={setSelectedIndustry}
      />
    </main>
  );
}
