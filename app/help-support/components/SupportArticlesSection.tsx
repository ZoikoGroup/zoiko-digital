"use client";

import React, { useState } from "react";
import {
  SUPPORT_SORT_OPTIONS,
  SUPPORT_TOPIC_OPTIONS,
  SupportArticleItem,
} from "./data";

interface SupportArticlesSectionProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedTopic: string;
  onTopicChange: (value: string) => void;
  selectedSort: string;
  onSortChange: (value: string) => void;
  filteredArticles: SupportArticleItem[];
  totalCount: number;
  onClearAll: () => void;
  onContactSupportForTopic: (topic: string) => void;
}

export default function SupportArticlesSection({
  searchQuery,
  onSearchQueryChange,
  selectedTopic,
  onTopicChange,
  selectedSort,
  onSortChange,
  filteredArticles,
  totalCount,
  onClearAll,
  onContactSupportForTopic,
}: SupportArticlesSectionProps) {
  const [activeCandidate, setActiveCandidate] =
    useState<SupportArticleItem | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <section
      id="support-articles"
      className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-14 lg:py-[80px]"
    >
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        {/* Header */}
        <div className="max-w-[646px]">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Support articles
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Search support answers
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Search and filter support guidance by topic. Contact support remains
            available at any time.
          </p>
        </div>

        {/* Search & filter card */}
        <div className="mt-[28px] rounded-[16px] border border-[#E1E8E8] bg-white p-[20px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-[12px] sm:flex-row sm:items-stretch"
          >
            <div className="relative flex-1">
              <img
                src="/images/help-support/icon-search.svg"
                alt=""
                width={20}
                height={20}
                className="pointer-events-none absolute left-[15px] top-1/2 h-[20px] w-[20px] -translate-y-1/2"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search topics, articles or keywords"
                aria-label="Search topics, articles or keywords"
                className="h-[48px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[44px] pr-[14px] font-[family-name:var(--font-inter)] text-[16px] text-[#19233A] placeholder:text-[#757575] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              style={{
                background:
                  "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
              }}
              className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
            >
              Search
            </button>
          </form>

          {/* Filters row */}
          <div className="mt-[14px] grid grid-cols-1 items-end gap-[12px] md:grid-cols-[1fr_1fr_auto]">
            <div>
              <label
                htmlFor="help-filter-topic"
                className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
              >
                Topic
              </label>
              <div className="relative">
                <select
                  id="help-filter-topic"
                  value={selectedTopic}
                  onChange={(e) => onTopicChange(e.target.value)}
                  className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                >
                  {SUPPORT_TOPIC_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/help-support/icon-chevron-down.svg"
                  alt=""
                  width={10}
                  height={6}
                  className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="help-filter-sort"
                className="mb-[5px] block font-[family-name:var(--font-inter)] text-[12.16px] font-bold uppercase leading-[18.24px] tracking-[0.04em] text-[#56697A]"
              >
                Sort
              </label>
              <div className="relative">
                <select
                  id="help-filter-sort"
                  value={selectedSort}
                  onChange={(e) => onSortChange(e.target.value)}
                  className="h-[44px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[16px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] text-black focus:border-[#0E8C7F] focus:outline-none"
                >
                  {SUPPORT_SORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/help-support/icon-chevron-down.svg"
                  alt=""
                  width={10}
                  height={6}
                  className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex h-[45.5px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Design preview banner */}
        <div className="mt-[26px] flex items-start gap-[10px] rounded-[8px] border border-[#F1D9A0] bg-[#FFF7E6] px-[14px] py-[12px]">
          <img
            src="/images/help-support/icon-preview-info.svg"
            alt=""
            width={18}
            height={18}
            className="mt-[1px] h-[18px] w-[18px] shrink-0"
          />
          <p className="font-[family-name:var(--font-inter)] text-[13.76px] leading-[20.64px] text-[#6B5418]">
            <strong className="font-bold">Design preview.</strong> The items
            below are editorial <em>candidates</em>, each marked “Candidate.”
            They are published only after a product owner verifies the exact
            interface, version, prerequisites and safe steps. Until then no
            article body is shown. Search and topic filters work against these
            candidates.
          </p>
        </div>

        {/* Count heading */}
        <h3 className="pt-[20px] font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold leading-[20.16px] text-[#19233A]">
          Support articles: {filteredArticles.length} of {totalCount} candidate
          articles
        </h3>

        {/* Candidate cards */}
        {filteredArticles.length === 0 ? (
          <div className="mt-[16px] rounded-[12px] border border-[#E1E8E8] bg-white p-10 text-center">
            <p className="font-[family-name:var(--font-jakarta)] text-[18px] font-bold text-[#19233A]">
              No candidate articles match your search
            </p>
            <p className="mt-2 font-[family-name:var(--font-inter)] text-[14.4px] text-[#56697A]">
              Clear your filters or contact the support team directly below.
            </p>
            <button
              type="button"
              onClick={onClearAll}
              className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-4 py-2 font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold text-[#0B6F64] hover:border-[#0E8C7F]"
            >
              Clear all
            </button>
          </div>
        ) : (
          <div className="mt-[16px] grid grid-cols-1 gap-[18px] lg:grid-cols-2">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="flex h-full flex-col gap-[10px] rounded-[12px] border border-[#E1E8E8] bg-white p-[22px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
              >
                <div className="flex items-center gap-[8px]">
                  <span className="font-[family-name:var(--font-inter)] text-[11.2px] font-bold uppercase leading-[16.8px] tracking-[0.06em] text-[#0E8C7F]">
                    {article.topic}
                  </span>
                  <span className="rounded-full bg-[#EFE6C9] px-[8px] py-[3px] font-[family-name:var(--font-inter)] text-[10.24px] font-extrabold uppercase leading-[15.36px] tracking-[0.06em] text-[#6B5418]">
                    Candidate
                  </span>
                </div>

                <h4 className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold leading-[21.84px] text-[#19233A]">
                  {article.title}
                </h4>

                <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[21.6px] text-[#56697A]">
                  {article.description}
                </p>

                <div className="pt-[2px]">
                  <div className="flex flex-wrap items-center gap-x-[14px] gap-y-[4px] border-t border-[#E1E8E8] pt-[11px] font-[family-name:var(--font-inter)] text-[12.48px] leading-[18.72px] text-[#56697A]">
                    <span>{article.appliesTo}</span>
                    <span>{article.reviewedStatus}</span>
                  </div>

                  <div className="pt-[10px]">
                    <button
                      type="button"
                      onClick={() => setActiveCandidate(article)}
                      className="inline-flex cursor-pointer items-center gap-[6px] font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#0B6F64] hover:underline"
                    >
                      <span>Read article</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        <nav
          aria-label="Support article pagination"
          className="mt-[30px] flex items-center justify-center gap-[6px]"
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
      </div>

      {/* Candidate Article Modal */}
      {activeCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-modal-title"
          onClick={() => setActiveCandidate(null)}
        >
          <div
            className="w-full max-w-[540px] rounded-[16px] border border-[#E1E8E8] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-[family-name:var(--font-inter)] text-[11.2px] font-bold uppercase tracking-[0.06em] text-[#0E8C7F]">
                  {activeCandidate.topic}
                </span>
                <span className="rounded-full bg-[#EFE6C9] px-[8px] py-[3px] font-[family-name:var(--font-inter)] text-[10.24px] font-extrabold uppercase tracking-[0.06em] text-[#6B5418]">
                  Candidate
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveCandidate(null)}
                aria-label="Close preview"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F3F8F7] text-[#19233A] hover:bg-[#E1E8E8]"
              >
                ✕
              </button>
            </div>

            <h3
              id="candidate-modal-title"
              className="mt-3 font-[family-name:var(--font-jakarta)] text-[20px] font-bold text-[#19233A]"
            >
              {activeCandidate.title}
            </h3>

            <p className="mt-3 font-[family-name:var(--font-inter)] text-[14.4px] leading-[22px] text-[#56697A]">
              {activeCandidate.description}
            </p>

            <div className="mt-4 rounded-[8px] border border-[#F1D9A0] bg-[#FFF7E6] px-3.5 py-2.5 font-[family-name:var(--font-inter)] text-[13px] leading-[19.5px] text-[#6B5418]">
              <strong className="font-bold">Candidate notice:</strong> This item
              is pending product-owner verification of exact interface, version,
              prerequisites and safe steps. No article body is published yet.
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E1E8E8] pt-4">
              <button
                type="button"
                onClick={() => {
                  const topic = activeCandidate.topic;
                  setActiveCandidate(null);
                  onContactSupportForTopic(topic);
                }}
                className="cursor-pointer font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#0B6F64] hover:underline"
              >
                Ask support about {activeCandidate.topic} →
              </button>

              <button
                type="button"
                onClick={() => setActiveCandidate(null)}
                className="cursor-pointer rounded-[8px] border-2 border-[#CDD9D8] px-4 py-1.5 font-[family-name:var(--font-jakarta)] text-[14px] font-bold text-[#19233A] hover:border-[#0E8C7F]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
