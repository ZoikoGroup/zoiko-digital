"use client";

import React, { useState } from "react";
import HeroAndFormSection from "./HeroAndFormSection";
import WhatToExpectSection from "./WhatToExpectSection";
import OnTheAgendaSection from "./OnTheAgendaSection";
import BeforeRequestFaqSection from "./BeforeRequestFaqSection";
import NextStepDarkSection from "./NextStepDarkSection";
import OtherPathsSection from "./OtherPathsSection";
import { DiscussionType } from "./data";

export default function RequestDemoClient() {
  const [discussionType, setDiscussionType] =
    useState<DiscussionType>("Product demo");
  const [selectedIndustry, setSelectedIndustry] = useState("");

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="w-full bg-white text-[#19233A]">
      <HeroAndFormSection
        discussionType={discussionType}
        onDiscussionTypeChange={setDiscussionType}
        selectedIndustry={selectedIndustry}
        onIndustryChange={setSelectedIndustry}
        onScrollToForm={() => scrollToId("demo-form")}
        onScrollToExpect={() => scrollToId("what-to-expect")}
      />

      <WhatToExpectSection />

      <OnTheAgendaSection selectedIndustry={selectedIndustry} />

      <BeforeRequestFaqSection />

      <NextStepDarkSection
        onRequestDemoClick={() => {
          setDiscussionType("Product demo");
          scrollToId("demo-form");
        }}
      />

      <OtherPathsSection />
    </div>
  );
}
