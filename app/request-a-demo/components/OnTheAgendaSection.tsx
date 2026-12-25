"use client";

import React from "react";
import { GENERAL_AGENDA_ITEMS, SECTOR_AGENDA_TOPICS } from "./data";

interface OnTheAgendaSectionProps {
  selectedIndustry: string;
}

export default function OnTheAgendaSection({
  selectedIndustry,
}: OnTheAgendaSectionProps) {
  const sectorTopics = selectedIndustry
    ? SECTOR_AGENDA_TOPICS[selectedIndustry]
    : undefined;

  return (
    <section className="w-full bg-white py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="max-w-[646px]">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            On the agenda
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            What can we explore together?
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            The exact scope depends on what you share and the team’s
            availability. Topics are areas to discuss, not product guarantees.
          </p>
        </div>

        <div className="mt-[44px] grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,612fr)_minmax(0,500fr)] lg:gap-[40px]">
          {/* Left box: General agenda */}
          <div className="rounded-[12px] border border-[#CCE7E1] bg-[#E5F1F1] px-[28px] py-[26px]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-[#19233A]">
              General agenda
            </h3>

            <ul className="flex flex-col gap-[11px] pt-[14px]">
              {GENERAL_AGENDA_ITEMS.map((item) => (
                <li
                  key={item}
                  className="relative pl-[26px] font-[family-name:var(--font-inter)] text-[15.36px] leading-[23.04px] text-[#19233A]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-[7px] h-[8px] w-[8px] rounded-full bg-[#0E8C7F]"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <p className="pt-[16px] font-[family-name:var(--font-inter)] text-[14.08px] leading-[21.12px] text-[#56697A]">
              For a specialist consultation we can also cover architecture,
              current systems, constraints, security needs and implementation
              questions — without a guarantee of a named architect, fixed
              duration or formal proposal.
            </p>
          </div>

          {/* Right box: Tailored to your sector */}
          <div className="rounded-[12px] border border-[#E1E8E8] bg-white p-[24px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <p className="font-[family-name:var(--font-inter)] text-[11.84px] font-bold uppercase leading-[17.76px] tracking-[0.06em] text-[#0E8C7F]">
              Relevant topics
            </p>

            <h3 className="pt-[8px] font-[family-name:var(--font-jakarta)] text-[17.6px] font-bold leading-[21.12px] text-[#19233A]">
              {selectedIndustry
                ? `Tailored to ${selectedIndustry}`
                : "Tailored to your sector"}
            </h3>

            {sectorTopics ? (
              <ul className="flex flex-col gap-[8px] pt-[10px]">
                {sectorTopics.map((topic) => (
                  <li
                    key={topic}
                    className="relative pl-[20px] font-[family-name:var(--font-inter)] text-[14.6px] leading-[22px] text-[#56697A]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-[8px] h-[6px] w-[6px] rounded-full bg-[#0E8C7F]"
                    />
                    {topic}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pt-[10px] font-[family-name:var(--font-inter)] text-[15.2px] leading-[22.8px] text-[#56697A]">
                Select an industry in the form and this panel will highlight
                topics relevant to your sector. Otherwise we’ll start from the
                general agenda.
              </p>
            )}

            <div className="pt-[18px]">
              <div
                className="overflow-hidden rounded-[8px] border border-[#E1E8E8]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                }}
              >
                <img
                  src="/images/request-a-demo/sector-consultation.jpg"
                  alt="Sector-specific digital consultation"
                  className="h-[251px] w-full object-cover"
                />
              </div>
            </div>

            <p className="pt-[7px] font-[family-name:var(--font-inter)] text-[15.2px] leading-[22.8px] text-[#56697A]">
              Illustrative concept. Not an actual product screenshot or customer
              record.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
