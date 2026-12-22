"use client";

import React from "react";
import { INDUSTRIES } from "./data";

interface IndustryFilterSectionProps {
  selectedIndustry: string;
  onSelectIndustry: (industry: string) => void;
}

export default function IndustryFilterSection({
  selectedIndustry,
  onSelectIndustry,
}: IndustryFilterSectionProps) {
  return (
    <section className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-[40px]">
      <div className="mx-auto max-w-[1200px] px-6">
        <h2 className="font-[family-name:var(--font-jakarta)] text-[17.6px] font-bold leading-[21.12px] tracking-[-0.01em] text-[#19233A]">
          Browse by industry
        </h2>

        <div className="mt-[18px] flex flex-wrap gap-x-[12px] gap-y-[10px]">
          {INDUSTRIES.map((industry) => {
            const isActive = selectedIndustry === industry;
            return (
              <button
                key={industry}
                type="button"
                onClick={() => onSelectIndustry(industry)}
                style={
                  isActive
                    ? {
                        background:
                          "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                      }
                    : undefined
                }
                className={`inline-flex h-[40px] cursor-pointer items-center justify-center rounded-full border-[1.5px] px-[16px] font-[family-name:var(--font-inter)] text-[14.08px] font-semibold transition-all ${
                  isActive
                    ? "border-[#0E8C7F] text-white"
                    : "border-[#CDD9D8] bg-white text-[#19233A] hover:border-[#0E8C7F]"
                }`}
              >
                {industry}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
