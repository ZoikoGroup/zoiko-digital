"use client";

import React, { useState } from "react";
import HeroSection from "./HeroSection";
import ServiceDirectorySection from "./ServiceDirectorySection";
import OrganizationPathwaysSection from "./OrganizationPathwaysSection";
import ServiceDeepDivesSection from "./ServiceDeepDivesSection";
import DecisionGuideSection from "./DecisionGuideSection";
import HowWeWorkSection from "./HowWeWorkSection";
import KeepExploringSection from "./KeepExploringSection";
import ServicesFaqSection from "./ServicesFaqSection";
import ProjectInquirySection from "./ProjectInquirySection";
import OtherPathsSection from "./OtherPathsSection";

export default function ServicesSolutionsClient() {
  const [selectedService, setSelectedService] = useState("");

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleDiscussService = (serviceValue: string) => {
    setSelectedService(serviceValue);
    scrollToId("project-inquiry");
  };

  return (
    <div className="w-full bg-white text-[#19233A]">
      <HeroSection
        onExploreSolutions={() => scrollToId("service-directory")}
      />

      <ServiceDirectorySection onNavigateToSection={scrollToId} />

      <OrganizationPathwaysSection onNavigateToSection={scrollToId} />

      <ServiceDeepDivesSection
        onNavigateToSection={scrollToId}
        onDiscussService={handleDiscussService}
      />

      <DecisionGuideSection onNavigateToSection={scrollToId} />

      <HowWeWorkSection />

      <KeepExploringSection />

      <ServicesFaqSection />

      <ProjectInquirySection
        selectedService={selectedService}
        onServiceChange={setSelectedService}
      />

      <OtherPathsSection />
    </div>
  );
}
