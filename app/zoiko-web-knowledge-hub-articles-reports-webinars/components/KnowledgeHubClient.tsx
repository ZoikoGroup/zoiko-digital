"use client";

import React, { useMemo, useState } from "react";
import HeroSection from "./HeroSection";
import ResourceTypesSection from "./ResourceTypesSection";
import IndustryFilterSection from "./IndustryFilterSection";
import ResourceLibrarySection from "./ResourceLibrarySection";
import GuidedLearningSection from "./GuidedLearningSection";
import StayUpdatedSection from "./StayUpdatedSection";
import FaqSection from "./FaqSection";
import NextStepSection from "./NextStepSection";
import { LearningPathItem, ResourceType, SAMPLE_RESOURCES } from "./data";

export default function KnowledgeHubClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("All industries");
  const [selectedType, setSelectedType] = useState("All resources");
  const [selectedTopic, setSelectedTopic] = useState("All topics");
  const [selectedDate, setSelectedDate] = useState("Any time");
  const [selectedSort, setSelectedSort] = useState("Newest");

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectTypeCard = (type: ResourceType) => {
    setSelectedType((prev) => (prev === type ? "All resources" : type));
    scrollToSection("resource-library");
  };

  const handleSelectIndustryPill = (industry: string) => {
    setSelectedIndustry(industry);
    scrollToSection("resource-library");
  };

  const handleStartPath = (path: LearningPathItem) => {
    setSelectedIndustry("All industries");
    setSelectedDate("Any time");
    setSearchQuery("");
    setSelectedType(path.filterType === "All" ? "All resources" : path.filterType);
    setSelectedTopic(path.filterTopic);
    scrollToSection("resource-library");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedIndustry("All industries");
    setSelectedType("All resources");
    setSelectedTopic("All topics");
    setSelectedDate("Any time");
    setSelectedSort("Newest");
  };

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = SAMPLE_RESOURCES.filter((item) => {
      if (
        selectedIndustry !== "All industries" &&
        item.industry !== selectedIndustry
      ) {
        return false;
      }

      if (selectedType !== "All resources" && item.type !== selectedType) {
        return false;
      }

      if (selectedTopic !== "All topics" && item.topic !== selectedTopic) {
        return false;
      }

      if (selectedDate !== "Any time") {
        if (selectedDate === "Q4 2026 (Oct–Dec)" && item.dateFilter !== "2026-Q4") {
          return false;
        }
        if (selectedDate === "Q3 2026 (Jul–Sep)" && item.dateFilter !== "2026-Q3") {
          return false;
        }
        if (selectedDate === "On demand" && item.dateFilter !== "On demand") {
          return false;
        }
        if (selectedDate === "Upcoming" && item.dateFilter !== "Upcoming") {
          return false;
        }
      }

      if (query) {
        const haystack =
          `${item.title} ${item.description} ${item.type} ${item.industry} ${item.topic} ${item.metaSecondary}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...matches];
    if (selectedSort === "Oldest") {
      sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    } else if (selectedSort === "Title A–Z") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // Preserve default Figma grid order on "Newest"
      sorted.sort(
        (a, b) =>
          SAMPLE_RESOURCES.findIndex((x) => x.id === a.id) -
          SAMPLE_RESOURCES.findIndex((x) => x.id === b.id)
      );
    }

    return sorted;
  }, [
    searchQuery,
    selectedIndustry,
    selectedType,
    selectedTopic,
    selectedDate,
    selectedSort,
  ]);

  return (
    <div className="w-full bg-white text-[#19233A]">
      <HeroSection
        onExploreClick={() => scrollToSection("resource-library")}
        onGetUpdatesClick={() => scrollToSection("stay-updated")}
      />

      <ResourceTypesSection
        selectedType={selectedType}
        onSelectType={handleSelectTypeCard}
      />

      <IndustryFilterSection
        selectedIndustry={selectedIndustry}
        onSelectIndustry={handleSelectIndustryPill}
      />

      <ResourceLibrarySection
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        selectedIndustry={selectedIndustry}
        onIndustryChange={setSelectedIndustry}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        selectedTopic={selectedTopic}
        onTopicChange={setSelectedTopic}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
        filteredResources={filteredResources}
        totalCount={SAMPLE_RESOURCES.length}
        onResetFilters={handleResetFilters}
      />

      <GuidedLearningSection onStartPath={handleStartPath} />

      <StayUpdatedSection />

      <FaqSection />

      <NextStepSection />
    </div>
  );
}
