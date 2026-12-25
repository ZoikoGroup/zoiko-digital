"use client";

import React from "react";
import { ORGANIZATION_PATHWAYS } from "./data";

interface OrganizationPathwaysSectionProps {
  onNavigateToSection: (anchorId: string) => void;
}

export default function OrganizationPathwaysSection({
  onNavigateToSection,
}: OrganizationPathwaysSectionProps) {
  return (
    <section className="w-full bg-white py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.64px] font-bold uppercase leading-[24.96px] tracking-[0.09em] text-[#56697A]">
            By organization
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[36px] sm:leading-[43.2px]">
            Pathways for your kind of organization
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.64px] font-normal leading-[24.96px] text-[#56697A]">
            Three common starting points. Each links to the relevant service
            sections; sector-specific context is set on the Industries page.
          </p>
        </div>

        <div className="mt-[46px] grid grid-cols-1 gap-[24px] lg:grid-cols-3">
          {ORGANIZATION_PATHWAYS.map((pathway) => (
            <article
              key={pathway.title}
              className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[#E1E8E8] bg-white shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
            >
              <div
                className="h-[206px] w-full shrink-0 overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                }}
              >
                <img
                  src={pathway.image}
                  alt={pathway.imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col gap-[12px] p-[22px_22px_24px]">
                <h3 className="font-[family-name:var(--font-jakarta)] text-[17.92px] font-bold leading-[21.5px] text-[#19233A]">
                  {pathway.title}
                </h3>

                <p className="font-[family-name:var(--font-inter)] text-[14.88px] font-normal leading-[22.32px] text-[#56697A]">
                  {pathway.description}
                </p>

                <ul className="flex flex-col gap-[7px]">
                  {pathway.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="relative pl-[20px] font-[family-name:var(--font-inter)] text-[14.08px] leading-[21.12px] text-[#19233A]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full bg-[#0E8C7F]"
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-wrap gap-[6px] pt-[6px]">
                  {pathway.pills.map((pill) => (
                    <button
                      key={pill.label}
                      type="button"
                      onClick={() => onNavigateToSection(pill.anchorId)}
                      className="inline-flex h-[29.2px] cursor-pointer items-center rounded-full border border-[#BFE3DC] bg-[#E5F1F1] px-[11px] font-[family-name:var(--font-inter)] text-[12.8px] font-semibold leading-[19.2px] text-[#0C5F57] transition-colors hover:border-[#0E8C7F]"
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                <p className="pt-[4px] font-[family-name:var(--font-inter)] text-[14.88px] leading-[22.32px] text-[#56697A]">
                  {pathway.note}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
