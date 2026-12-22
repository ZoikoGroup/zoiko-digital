"use client";

import React from "react";
import { SERVICE_DIRECTORY_CARDS } from "./data";

interface ServiceDirectorySectionProps {
  onNavigateToSection: (anchorId: string) => void;
}

export default function ServiceDirectorySection({
  onNavigateToSection,
}: ServiceDirectorySectionProps) {
  return (
    <section
      id="service-directory"
      className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-14 lg:py-[80px]"
    >
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.64px] font-bold uppercase leading-[24.96px] tracking-[0.09em] text-[#56697A]">
            Service directory
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[36px] sm:leading-[43.2px]">
            Find the right service for your goals
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.64px] font-normal leading-[24.96px] text-[#56697A]">
            Choose a service area to review typical work, possible deliverables
            and considerations for your project.
          </p>
        </div>

        <div className="mt-[46px] grid grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_DIRECTORY_CARDS.map((card) => (
            <article
              key={card.id}
              className="flex h-full flex-col gap-[12px] rounded-[12px] border border-[#E1E8E8] bg-white px-[24px] py-[26px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] transition-shadow hover:shadow-md"
            >
              <div
                className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[11px]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E8C7F 0%, #14C6A4 100%)",
                }}
              >
                <img
                  src={card.icon}
                  alt=""
                  width={24}
                  height={24}
                  className="h-[24px] w-[24px]"
                />
              </div>

              <h3 className="font-[family-name:var(--font-jakarta)] text-[17.28px] font-bold leading-[20.74px] text-[#19233A]">
                {card.title}
              </h3>

              <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.88px] font-normal leading-[22.32px] text-[#56697A]">
                {card.description}
              </p>

              <button
                type="button"
                onClick={() => onNavigateToSection(card.anchorId)}
                className="inline-flex cursor-pointer items-center gap-[6px] self-start font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#0B6F64] hover:underline"
              >
                <span>Explore service</span>
                <span aria-hidden="true">→</span>
              </button>

              {card.extraLinkLabel && card.extraAnchorId && (
                <div className="mt-[4px] border-t border-dashed border-[#CDD9D8] pt-[12px]">
                  <p className="font-[family-name:var(--font-inter)] text-[14.88px] leading-[22.32px] text-[#56697A]">
                    Includes{" "}
                    <button
                      type="button"
                      onClick={() => onNavigateToSection(card.extraAnchorId!)}
                      className="cursor-pointer font-semibold text-[#0B6F64] hover:underline"
                    >
                      {card.extraLinkLabel}
                    </button>
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
