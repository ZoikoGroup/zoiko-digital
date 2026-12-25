"use client";

import React, { useState } from "react";
import {
  DATE_OPTIONS,
  INDUSTRIES,
  RESOURCE_TYPE_OPTIONS,
  ResourceItem,
  SORT_OPTIONS,
  TOPIC_OPTIONS,
} from "./data";

interface ResourceLibrarySectionProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedIndustry: string;
  onIndustryChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  selectedTopic: string;
  onTopicChange: (value: string) => void;
  selectedDate: string;
  onDateChange: (value: string) => void;
  selectedSort: string;
  onSortChange: (value: string) => void;
  filteredResources: ResourceItem[];
  totalCount: number;
  onResetFilters: () => void;
}

export default function ResourceLibrarySection({
  searchQuery,
  onSearchQueryChange,
  selectedIndustry,
  onIndustryChange,
  selectedType,
  onTypeChange,
  selectedTopic,
  onTopicChange,
  selectedDate,
  onDateChange,
  selectedSort,
  onSortChange,
  filteredResources,
  totalCount,
  onResetFilters,
}: ResourceLibrarySectionProps) {
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [activePreview, setActivePreview] = useState<ResourceItem | null>(null);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedIndustry !== "All industries" ||
    selectedType !== "All resources" ||
    selectedTopic !== "All topics" ||
    selectedDate !== "Any time" ||
    selectedSort !== "Newest";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <section id="resource-library" className="w-full bg-white py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        {/* Header */}
        <div className="max-w-[646px]">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Resource library
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Explore the resource library
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Search and filter resources by industry, type, topic and date.
            Filters stay visible and editable.
          </p>
        </div>

        {/* Search & Filters Card */}
        <div className="mt-[28px] rounded-[16px] border border-[#E1E8E8] bg-white p-[22px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-[12px] sm:flex-row sm:items-stretch"
          >
            <div className="relative flex-1">
              <img
                src="/images/Knowledgehub/icon-search.svg"
                alt=""
                width={20}
                height={20}
                className="pointer-events-none absolute left-[15px] top-1/2 h-[20px] w-[20px] -translate-y-1/2"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search titles, topics or authors"
                aria-label="Search titles, topics or authors"
                className="h-[48.5px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[44px] pr-[14px] font-[family-name:var(--font-inter)] text-[16px] text-[#19233A] placeholder:text-[#757575] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              style={{
                background:
                  "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
              }}
              className="inline-flex h-[48.5px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
            >
              Search
            </button>
          </form>

          {/* Collapsible Filters */}
          <div className="mt-[16px]">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              className="inline-flex cursor-pointer items-center gap-[8px] font-[family-name:var(--font-inter)] text-[16px] leading-[24px] text-[#19233A]"
            >
              <span
                className={`inline-block transition-transform duration-150 ${
                  filtersOpen ? "rotate-90" : ""
                }`}
                aria-hidden="true"
              >
                ▸
              </span>
              <span>Filters</span>
            </button>

            {filtersOpen && (
              <div className="mt-[12px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-5">
                {/* Industry */}
                <div>
                  <label
                    htmlFor="kh-filter-industry"
                    className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
                  >
                    Industry
                  </label>
                  <div className="relative">
                    <select
                      id="kh-filter-industry"
                      value={selectedIndustry}
                      onChange={(e) => onIndustryChange(e.target.value)}
                      className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                    >
                      {INDUSTRIES.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/Knowledgehub/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>

                {/* Resource type */}
                <div>
                  <label
                    htmlFor="kh-filter-type"
                    className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
                  >
                    Resource type
                  </label>
                  <div className="relative">
                    <select
                      id="kh-filter-type"
                      value={selectedType}
                      onChange={(e) => onTypeChange(e.target.value)}
                      className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                    >
                      {RESOURCE_TYPE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/Knowledgehub/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>

                {/* Topic */}
                <div>
                  <label
                    htmlFor="kh-filter-topic"
                    className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
                  >
                    Topic
                  </label>
                  <div className="relative">
                    <select
                      id="kh-filter-topic"
                      value={selectedTopic}
                      onChange={(e) => onTopicChange(e.target.value)}
                      className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                    >
                      {TOPIC_OPTIONS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/Knowledgehub/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label
                    htmlFor="kh-filter-date"
                    className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
                  >
                    Date
                  </label>
                  <div className="relative">
                    <select
                      id="kh-filter-date"
                      value={selectedDate}
                      onChange={(e) => onDateChange(e.target.value)}
                      className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                    >
                      {DATE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/Knowledgehub/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label
                    htmlFor="kh-filter-sort"
                    className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
                  >
                    Sort
                  </label>
                  <div className="relative">
                    <select
                      id="kh-filter-sort"
                      value={selectedSort}
                      onChange={(e) => onSortChange(e.target.value)}
                      className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/Knowledgehub/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Design Preview Notice */}
        <div className="mt-[28px] flex items-start gap-[10px] rounded-[8px] border border-[#F1D9A0] bg-[#FFF7E6] px-[14px] py-[12px]">
          <img
            src="/images/Knowledgehub/icon-preview-info.svg"
            alt=""
            width={18}
            height={18}
            className="mt-[1px] h-[18px] w-[18px] shrink-0"
          />
          <p className="font-[family-name:var(--font-inter)] text-[13.76px] leading-[20.64px] text-[#6B5418]">
            <strong className="font-bold">Design preview.</strong> The cards
            below are example layouts, each marked “Example.” Live resources
            appear here only once content is published and approved; until then
            the catalog is empty. Filters and search are fully functional
            against these samples.
          </p>
        </div>

        {/* Count row */}
        <div className="mt-[20px] flex flex-wrap items-center justify-between gap-3">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold leading-[20.16px] text-[#19233A]">
            Showing {filteredResources.length} of {totalCount} example resources
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer font-[family-name:var(--font-inter)] text-[14.08px] font-semibold text-[#0B6F64] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Cards grid */}
        {filteredResources.length === 0 ? (
          <div className="mt-[20px] rounded-[12px] border border-[#E1E8E8] bg-[#F3F8F7] p-10 text-center">
            <p className="font-[family-name:var(--font-jakarta)] text-[18px] font-bold text-[#19233A]">
              No example resources match your current filters
            </p>
            <p className="mt-2 font-[family-name:var(--font-inter)] text-[14.4px] text-[#56697A]">
              Try adjusting your search keywords, industry or resource type.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-4 py-2 font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold text-[#0B6F64] hover:border-[#0E8C7F]"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="mt-[16px] grid grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((item) => (
              <article
                key={item.id}
                className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[#E1E8E8] bg-white shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] transition-shadow hover:shadow-md"
              >
                <div
                  className="relative h-[206px] w-full shrink-0 overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-[10px] top-[10px] rounded-full bg-[#1E1A4D]/92 px-[9px] py-[4px] font-[family-name:var(--font-inter)] text-[10.56px] font-extrabold uppercase leading-[15.84px] tracking-[0.06em] text-white">
                    Example
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-[9px] p-[18px_20px_20px]">
                  <p className="font-[family-name:var(--font-inter)] text-[11.2px] font-bold uppercase leading-[16.8px] tracking-[0.06em] text-[#0E8C7F]">
                    {item.type}
                  </p>

                  <h3 className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold leading-[21.84px] text-[#19233A]">
                    {item.title}
                  </h3>

                  <p className="font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[21.6px] text-[#56697A]">
                    {item.description}
                  </p>

                  <div className="mt-auto pt-[2px]">
                    <div
                      className={`border-t border-[#E1E8E8] pt-[12px] font-[family-name:var(--font-inter)] text-[12.48px] leading-[18.72px] text-[#56697A] ${
                        item.metaStacked
                          ? "flex flex-col gap-[4px]"
                          : "flex flex-wrap items-center gap-x-[14px] gap-y-[4px]"
                      }`}
                    >
                      <span>{item.metaPrimary}</span>
                      <span>{item.metaSecondary}</span>
                    </div>

                    <div className="mt-[12px]">
                      <button
                        type="button"
                        onClick={() => setActivePreview(item)}
                        className="inline-flex cursor-pointer items-center gap-[6px] font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#0B6F64] hover:underline"
                      >
                        <span>{item.ctaLabel}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        <nav
          aria-label="Resource pagination"
          className="mt-[36px] flex items-center justify-center gap-[6px]"
        >
          <button
            type="button"
            disabled
            className="inline-flex h-[36px] items-center justify-center rounded-[8px] border border-[#CDD9D8] bg-white px-[12px] font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A] opacity-45"
          >
            ← Previous
          </button>

          <button
            type="button"
            aria-current="page"
            className="inline-flex h-[36px] w-[42px] items-center justify-center rounded-[8px] border border-[#0E8C7F] bg-[#0E8C7F] px-[12px] font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-white"
          >
            1
          </button>

          <button
            type="button"
            disabled
            className="inline-flex h-[36px] items-center justify-center rounded-[8px] border border-[#CDD9D8] bg-white px-[12px] font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A] opacity-45"
          >
            Next →
          </button>
        </nav>

        <p className="mt-[12px] text-center font-[family-name:var(--font-inter)] text-[13.12px] leading-[19.68px] text-[#56697A]">
          One page of example layouts shown. Real pagination activates once the
          catalog has published resources.
        </p>
      </div>

      {/* Interactive Example Resource Preview Modal */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-preview-title"
          onClick={() => setActivePreview(null)}
        >
          <div
            className="w-full max-w-[560px] overflow-hidden rounded-[16px] border border-[#E1E8E8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-[220px] w-full">
              <img
                src={activePreview.image}
                alt={activePreview.imageAlt}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#1E1A4D]/92 px-3 py-1 font-[family-name:var(--font-inter)] text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">
                Example
              </span>
              <button
                type="button"
                onClick={() => setActivePreview(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#19233A] shadow hover:bg-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <p className="font-[family-name:var(--font-inter)] text-[11.2px] font-bold uppercase tracking-[0.06em] text-[#0E8C7F]">
                {activePreview.type} · {activePreview.industry}
              </p>
              <h3
                id="resource-preview-title"
                className="mt-2 font-[family-name:var(--font-jakarta)] text-[20px] font-bold text-[#19233A]"
              >
                {activePreview.title}
              </h3>
              <p className="mt-3 font-[family-name:var(--font-inter)] text-[14.4px] leading-[22px] text-[#56697A]">
                {activePreview.description}
              </p>
              <div className="mt-4 rounded-[8px] border border-[#F1D9A0] bg-[#FFF7E6] px-3.5 py-2.5 font-[family-name:var(--font-inter)] text-[13px] leading-[19.5px] text-[#6B5418]">
                <strong className="font-bold">Design preview:</strong>{" "}
                {activePreview.previewNote}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E1E8E8] pt-4">
                <span className="font-[family-name:var(--font-inter)] text-[12.5px] text-[#56697A]">
                  {activePreview.metaPrimary} · {activePreview.metaSecondary}
                </span>
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="cursor-pointer rounded-[8px] border-2 border-[#CDD9D8] px-4 py-1.5 font-[family-name:var(--font-jakarta)] text-[14px] font-bold text-[#0B6F64] hover:border-[#0E8C7F]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
