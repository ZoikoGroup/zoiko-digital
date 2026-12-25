"use client";

import React from "react";

interface HeroSectionProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchSubmit: () => void;
  onContactSupportClick: () => void;
}

export default function HeroSection({
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  onContactSupportClick,
}: HeroSectionProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(118deg, #15294D 0%, #0E4A63 44%, #0E8C7F 82%, #14C6A4 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 90% -10%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 py-12 lg:py-[62px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,607fr)_minmax(0,497fr)] lg:gap-[48px]">
          {/* Left column */}
          <div className="flex flex-col">
            <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#9FF0DF]">
              Help &amp; Support
            </p>

            <h1 className="pt-[14px] max-w-[486px] font-[family-name:var(--font-jakarta)] text-[36px] font-extrabold leading-[1.2] tracking-[-0.01em] text-white sm:text-[44px] lg:text-[49.6px] lg:leading-[59.52px]">
              How can we help you?
            </h1>

            <p className="pt-[14px] max-w-[533px] font-[family-name:var(--font-inter)] text-[17.6px] font-normal leading-[26.4px] text-[#DFF2EF]">
              Find support guidance for your Zoiko Digital service, or contact
              our team for help with an issue.
            </p>

            {/* Hero search */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-[12px] pt-[22px] sm:flex-row sm:items-stretch"
            >
              <div className="relative flex-1">
                <img
                  src="/images/help-support/icon-hero-search.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="pointer-events-none absolute left-[16px] top-1/2 h-[20px] w-[20px] -translate-y-1/2"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Search topics, articles or keywords"
                  aria-label="Search topics, articles or keywords"
                  className="h-[52px] w-full rounded-[8px] bg-white pl-[46px] pr-[14px] font-[family-name:var(--font-inter)] text-[16px] text-[#19233A] placeholder:text-[#757575] focus:outline-none focus:ring-2 focus:ring-[#9FF0DF]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-[52px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent bg-white px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-[#0C5F57] transition-colors hover:bg-[#EAF8F5]"
              >
                Search
              </button>
            </form>

            {/* Hint */}
            <div className="flex items-start gap-[8px] pt-[12px]">
              <img
                src="/images/help-support/icon-hero-info.svg"
                alt=""
                width={16}
                height={16}
                className="mt-[2px] h-[16px] w-[16px] shrink-0"
              />
              <p className="max-w-[406px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[19.68px] text-[#BFE8E0]">
                Use a short topic such as “invoice” or “account access.” Do not
                enter passwords, payment information or personal details.
              </p>
            </div>

            {/* CTA */}
            <div className="flex flex-wrap items-center gap-[12px] pt-[20px]">
              <button
                type="button"
                onClick={onContactSupportClick}
                className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-white/55 px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-white/10"
              >
                Contact support
              </button>
              <span className="font-[family-name:var(--font-inter)] text-[14.08px] leading-[21.12px] text-[#DFF2EF]">
                No sales form — this reaches the support team.
              </span>
            </div>
          </div>

          {/* Right column */}
          <div className="w-full">
            <div
              className="overflow-hidden rounded-[16px] border border-white/18 shadow-[0_18px_50px_rgba(15,35,55,0.14)]"
              style={{
                background: "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
              }}
            >
              <img
                src="/images/help-support/hero-support-specialist.jpg"
                alt="Support specialist finding guidance for a customer"
                className="h-[260px] w-full object-cover sm:h-[330px] lg:h-[371px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
