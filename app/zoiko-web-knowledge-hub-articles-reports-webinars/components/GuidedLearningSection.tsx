"use client";

import React from "react";
import { LEARNING_PATHS, LearningPathItem } from "./data";

interface GuidedLearningSectionProps {
  onStartPath: (path: LearningPathItem) => void;
}

export default function GuidedLearningSection({
  onStartPath,
}: GuidedLearningSectionProps) {
  return (
    <section className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        {/* Header */}
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Guided learning
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Guided learning paths
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Curated sequences organizing available resources. They do not imply
            accreditation, certification or a credential.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-[42px] grid grid-cols-1 gap-[24px] lg:grid-cols-2">
          {LEARNING_PATHS.map((path) => (
            <article
              key={path.id}
              className="flex h-full flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
            >
              <div className="flex items-center gap-[12px] pb-[12px]">
                <div
                  className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px]"
                  style={{
                    background:
                      "linear-gradient(135deg, #0E8C7F 0%, #14C6A4 100%)",
                  }}
                >
                  <img
                    src={path.icon}
                    alt=""
                    width={24}
                    height={24}
                    className="h-[24px] w-[24px]"
                  />
                </div>

                <div>
                  <p className="font-[family-name:var(--font-inter)] text-[11.52px] font-bold uppercase leading-[17.28px] tracking-[0.06em] text-[#0E8C7F]">
                    {path.level}
                  </p>
                  <h3 className="font-[family-name:var(--font-jakarta)] text-[19.2px] font-bold leading-[23.04px] text-[#19233A]">
                    {path.title}
                  </h3>
                </div>
              </div>

              <p className="pt-[10px] pb-[16px] font-[family-name:var(--font-inter)] text-[14.88px] leading-[22.32px] text-[#56697A]">
                {path.description}
              </p>

              <ol className="flex flex-col gap-[10px] py-[16px]">
                {path.steps.map((step, index) => (
                  <li key={step} className="flex items-center gap-[12px]">
                    <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-[#10A99A] bg-[#E5F1F1] font-[family-name:var(--font-inter)] text-[12.48px] font-semibold text-[#0B6F64]">
                      {index + 1}
                    </span>
                    <span className="font-[family-name:var(--font-inter)] text-[14.88px] leading-[22.32px] text-[#19233A]">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>

              <p className="pt-[4px] font-[family-name:var(--font-inter)] text-[12.48px] leading-[18.72px] text-[#56697A]">
                {path.note}
              </p>

              <div className="mt-auto pt-[16px]">
                <button
                  type="button"
                  onClick={() => onStartPath(path)}
                  className="inline-flex h-[43.12px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[16px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
                >
                  Start learning path
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
