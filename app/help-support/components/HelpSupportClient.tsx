"use client";

import React, { useMemo, useRef, useState } from "react";
import HeroSection from "./HeroSection";
import SupportTopicsSection from "./SupportTopicsSection";
import SupportArticlesSection from "./SupportArticlesSection";
import HelpRoutesSection from "./HelpRoutesSection";
import ContactSupportSection from "./ContactSupportSection";
import SupportFaqSection from "./SupportFaqSection";
import OtherResourcesSection from "./OtherResourcesSection";
import {
  CANDIDATE_ARTICLES,
  HelpRouteCard,
  SupportTopicName,
} from "./data";

export default function HelpSupportClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All topics");
  const [selectedSort, setSelectedSort] = useState("Relevance");
  const [formSupportTopic, setFormSupportTopic] = useState("");
  const referenceInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectTopicCard = (topic: SupportTopicName) => {
    setSelectedTopic((prev) => (prev === topic ? "All topics" : topic));
    scrollToId("support-articles");
  };

  const handleClearAll = () => {
    setSearchQuery("");
    setSelectedTopic("All topics");
    setSelectedSort("Relevance");
  };

  const handleSelectRoute = (card: HelpRouteCard) => {
    if (card.presetTopic) {
      setFormSupportTopic(card.presetTopic);
    }
    scrollToId(card.targetId);
    if (card.focusReference) {
      setTimeout(() => referenceInputRef.current?.focus(), 400);
    }
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = CANDIDATE_ARTICLES.filter((article) => {
      if (selectedTopic !== "All topics" && article.topic !== selectedTopic) {
        return false;
      }

      if (q) {
        const haystack =
          `${article.title} ${article.description} ${article.topic}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...matches];
    if (selectedSort === "Topic A–Z") {
      sorted.sort(
        (a, b) =>
          a.topic.localeCompare(b.topic) || a.sortOrder - b.sortOrder
      );
    } else if (selectedSort === "Title A–Z") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    }

    return sorted;
  }, [searchQuery, selectedTopic, selectedSort]);

  return (
    <div className="w-full bg-white text-[#19233A]">
      <HeroSection
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchSubmit={() => scrollToId("support-articles")}
        onContactSupportClick={() => scrollToId("contact-support")}
      />

      <SupportTopicsSection
        selectedTopic={selectedTopic}
        onSelectTopic={handleSelectTopicCard}
      />

      <SupportArticlesSection
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        selectedTopic={selectedTopic}
        onTopicChange={setSelectedTopic}
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
        filteredArticles={filteredArticles}
        totalCount={CANDIDATE_ARTICLES.length}
        onClearAll={handleClearAll}
        onContactSupportForTopic={(topic) => {
          setFormSupportTopic(topic);
          scrollToId("contact-support");
        }}
      />

      <HelpRoutesSection
        onSelectRoute={handleSelectRoute}
        onContactSupportClick={() => scrollToId("contact-support")}
      />

      <ContactSupportSection
        supportTopic={formSupportTopic}
        onSupportTopicChange={setFormSupportTopic}
        referenceInputRef={referenceInputRef}
      />

      <SupportFaqSection />

      <OtherResourcesSection />
    </div>
  );
}
