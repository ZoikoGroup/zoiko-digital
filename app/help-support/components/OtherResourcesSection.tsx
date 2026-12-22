"use client";

import React from "react";
import Link from "next/link";
import { OTHER_RESOURCES_CARDS } from "./data";

export default function OtherResourcesSection() {
  return (
    <section className="w-full bg-[#F3F8F7] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Other resources
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Learning and commercial resources
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            These are separate from support. Existing support is never gated by
            a purchase or a sales lead.
          </p>
        </div>

        <div className="mt-[42px] grid grid-cols-1 gap-[24px] lg:grid-cols-3">
          {OTHER_RESOURCES_CARDS.map((card) => (
            <article
              key={card.title}
              className="flex h-full flex-col gap-[10px] rounded-[12px] border border-[#E1E8E8] bg-white p-[24px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] transition-shadow hover:shadow-md"
            >
              <p className="font-[family-name:var(--font-inter)] text-[11.52px] font-bold uppercase leading-[17.28px] tracking-[0.07em] text-[#0E8C7F]">
                {card.eyebrow}
              </p>

              <h3 className="font-[family-name:var(--font-jakarta)] text-[17.28px] font-bold leading-[20.74px] text-[#19233A]">
                {card.title}
              </h3>

              <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.72px] font-normal leading-[22.08px] text-[#56697A]">
                {card.description}
              </p>

              <Link
                href={card.href}
                className="inline-flex items-center gap-[6px] pt-[2px] font-[family-name:var(--font-inter)] text-[16px] font-semibold leading-[24px] text-[#0B6F64] hover:underline"
              >
                <span>{card.ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
