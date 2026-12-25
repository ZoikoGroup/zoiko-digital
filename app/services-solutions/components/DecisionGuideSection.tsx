"use client";

import React from "react";
import Link from "next/link";
import { DECISION_GUIDE_ROWS, SCALE_CARDS } from "./data";

interface DecisionGuideSectionProps {
  onNavigateToSection: (anchorId: string) => void;
}

export default function DecisionGuideSection({
  onNavigateToSection,
}: DecisionGuideSectionProps) {
  return (
    <section className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.64px] font-bold uppercase leading-[24.96px] tracking-[0.09em] text-[#56697A]">
            Decision guide
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[36px] sm:leading-[43.2px]">
            Choose the right starting point for your organization
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.64px] font-normal leading-[24.96px] text-[#56697A]">
            A decision guide, not a product entitlement or pricing matrix. Each
            service links to its section.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="mt-[46px] overflow-x-auto rounded-[12px] border border-[#E1E8E8] bg-white shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="bg-[#15294D]">
                <th className="w-[33%] px-[18px] py-[15px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  Your objective
                </th>
                <th className="w-[26%] px-[18px] py-[15px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  Recommended starting section
                </th>
                <th className="w-[41%] px-[18px] py-[15px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  What to bring
                </th>
              </tr>
            </thead>
            <tbody>
              {DECISION_GUIDE_ROWS.map((row, index) => (
                <tr
                  key={row.objective}
                  className={`border-t border-[#E1E8E8] ${
                    index % 2 === 1 ? "bg-[#F3F8F7]" : "bg-white"
                  }`}
                >
                  <td className="px-[18px] py-[15px] font-[family-name:var(--font-inter)] text-[14.72px] font-semibold leading-[22.08px] text-[#19233A]">
                    {row.objective}
                  </td>
                  <td className="px-[18px] py-[15px] font-[family-name:var(--font-inter)] text-[14.72px] font-semibold leading-[22.08px]">
                    <button
                      type="button"
                      onClick={() => onNavigateToSection(row.anchorId)}
                      className="cursor-pointer text-left text-[#0B6F64] hover:underline"
                    >
                      {row.sectionLabel}
                    </button>
                  </td>
                  <td className="px-[18px] py-[15px] font-[family-name:var(--font-inter)] text-[14.72px] font-normal leading-[22.08px] text-[#19233A]">
                    {row.whatToBring}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 3 Scale Cards */}
        <div className="mt-[40px] grid grid-cols-1 gap-[24px] lg:grid-cols-3">
          {SCALE_CARDS.map((card) => (
            <article
              key={card.eyebrow}
              className="flex h-full flex-col gap-[12px] rounded-[12px] border border-[#E1E8E8] bg-white px-[24px] py-[26px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
            >
              <p className="font-[family-name:var(--font-inter)] text-[11.84px] font-bold uppercase leading-[17.76px] tracking-[0.06em] text-[#0E8C7F]">
                {card.eyebrow}
              </p>

              <h3 className="font-[family-name:var(--font-jakarta)] text-[17.6px] font-bold leading-[21.12px] text-[#19233A]">
                {card.title}
              </h3>

              <p className="font-[family-name:var(--font-inter)] text-[14.88px] font-normal leading-[22.32px] text-[#56697A]">
                {card.description}
              </p>

              <div className="flex flex-wrap gap-[10px] pt-[4px]">
                {card.actions.map((action) =>
                  action.href ? (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="inline-flex items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
                    >
                      {action.label}
                    </Link>
                  ) : (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => onNavigateToSection(action.anchorId!)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
                    >
                      {action.label}
                    </button>
                  )
                )}
              </div>

              {card.note && (
                <p className="mt-auto pt-[4px] font-[family-name:var(--font-inter)] text-[14.88px] leading-[22.32px] text-[#56697A]">
                  {card.note}
                </p>
              )}
            </article>
          ))}
        </div>

        <p className="pt-[26px] text-center font-[family-name:var(--font-inter)] text-[13.76px] leading-[20.64px] text-[#56697A]">
          Scale paths are needs-based guidance. They do not imply a fixed plan,
          eligibility, guaranteed capacity or pricing. Pricing &amp; Packages is
          maintained separately.
        </p>
      </div>
    </section>
  );
}
