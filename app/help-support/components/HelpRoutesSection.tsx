"use client";

import React from "react";
import { HELP_ROUTE_CARDS, HelpRouteCard } from "./data";

interface HelpRoutesSectionProps {
  onSelectRoute: (card: HelpRouteCard) => void;
  onContactSupportClick: () => void;
}

export default function HelpRoutesSection({
  onSelectRoute,
  onContactSupportClick,
}: HelpRoutesSectionProps) {
  return (
    <section className="w-full bg-white py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Get to the right place
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Choose the kind of help you need
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Each route points to the correct, safe path. Technical support,
            billing, security reporting and sales are kept separate.
          </p>
        </div>

        <div className="mt-[42px] grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-3">
          {HELP_ROUTE_CARDS.map((card) => (
            <article
              key={card.id}
              className="flex h-full flex-col gap-[10px] rounded-[12px] border border-[#E1E8E8] bg-white p-[22px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
            >
              <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] border border-[#BFE3DC] bg-[#E5F1F1]">
                <img
                  src={card.icon}
                  alt=""
                  width={20}
                  height={20}
                  className="h-[20px] w-[20px]"
                />
              </div>

              <h3 className="font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-[#19233A]">
                {card.title}
              </h3>

              <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.08px] font-normal leading-[21.12px] text-[#56697A]">
                {card.description}
              </p>

              <button
                type="button"
                onClick={() => onSelectRoute(card)}
                className="inline-flex cursor-pointer items-center gap-[6px] self-start font-[family-name:var(--font-inter)] text-[13.76px] font-semibold leading-[20.64px] text-[#0B6F64] hover:underline"
              >
                <span>{card.ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>

        {/* Service status unavailable notice */}
        <div
          id="service-status"
          className="mt-[28px] flex items-start gap-[16px] rounded-[12px] border border-[#E1E8E8] border-l-[5px] border-l-[#B4820C] bg-white px-[24px] py-[20px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
        >
          <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-[#F1D9A0] bg-[#FFF7E6]">
            <img
              src="/images/help-support/icon-status-warning.svg"
              alt=""
              width={18}
              height={18}
              className="h-[18px] w-[18px]"
            />
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-[#19233A]">
              Service status is currently unavailable
            </h3>
            <p className="pt-[4px] font-[family-name:var(--font-inter)] text-[14.4px] leading-[21.6px] text-[#56697A]">
              A verified status feed is not connected on this page, so no live
              operational indicator is shown. For help with a disruption,{" "}
              <button
                type="button"
                onClick={onContactSupportClick}
                className="cursor-pointer font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
              >
                contact support
              </button>{" "}
              and describe the impact. We don’t imply real-time monitoring or an
              uptime guarantee.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
