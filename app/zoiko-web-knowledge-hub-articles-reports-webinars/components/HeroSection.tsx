"use client";

import React from "react";

interface HeroSectionProps {
  onExploreClick: () => void;
  onGetUpdatesClick: () => void;
}

export default function HeroSection({
  onExploreClick,
  onGetUpdatesClick,
}: HeroSectionProps) {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(118deg, #15294D 0%, #0E4A63 44%, #0E8C7F 80%, #14C6A4 100%)",
      }}
    >
      {/* Radial ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 88% -10%, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0) 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 py-12 lg:py-[66px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,596fr)_minmax(0,508fr)] lg:gap-12">
          {/* Left column */}
          <div className="flex flex-col">
            <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#9FF0DF]">
              Knowledge Hub
            </p>

            <h1 className="mt-[14px] max-w-[581px] font-[family-name:var(--font-jakarta)] text-[34px] font-extrabold leading-[1.2] tracking-[-0.01em] text-white sm:text-[42px] lg:text-[48.8px] lg:leading-[58.56px]">
              Knowledge Hub: explore digital insights and resources
            </h1>

            <p className="mt-[18px] max-w-[596px] font-[family-name:var(--font-inter)] text-[17.6px] font-normal leading-[26.4px] text-[#DFF2EF]">
              Find articles, project evidence, research, webinars, technical
              guidance and compliance updates relevant to your organization and
              interests.
            </p>

            <div className="mt-[28px] flex flex-wrap items-center gap-[14px]">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-white/55 px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-white/10"
              >
                Explore resources
              </button>

              <button
                type="button"
                onClick={onGetUpdatesClick}
                className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-[#0B6F64]"
              >
                Get updates
              </button>
            </div>
          </div>

          {/* Right column */}
          <div className="w-full">
            <div
              className="overflow-hidden rounded-[16px] border border-white/20 shadow-[0_18px_50px_rgba(15,35,55,0.14)]"
              style={{
                background: "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
              }}
            >
              <img
                src="/images/Knowledgehub/hero-knowledge-hub.jpg"
                alt="Digital insights and research library"
                className="h-[260px] w-full object-cover sm:h-[340px] lg:h-[407px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
