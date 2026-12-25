"use client";

import { useState } from "react";
import { INDUSTRY_FAQS } from "./data";

export default function IndustryFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="w-full bg-white py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] py-[14px]">
        <div className="mx-auto max-w-[626px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold uppercase leading-[25.2px] tracking-[0.09em] text-[#56697A]">
            Questions
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[36.8px]">
            Frequently asked questions
          </h2>
        </div>

        <div className="mx-auto mt-[48px] flex max-w-[820px] flex-col gap-[12px]">
          {INDUSTRY_FAQS.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className="rounded-[12px] border border-[#E1E8E8] bg-white shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-[16px] px-[24px] py-[20px] text-left"
                >
                  <span className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold leading-[24.72px] text-[#19233A]">
                    {faq.question}
                  </span>

                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#CDD9D8]">
                    <img
                      src="/images/industry/icon-faq-toggle.svg"
                      alt=""
                      aria-hidden="true"
                      className={`h-[14px] w-[14px] transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-[24px] pb-[22px]">
                    <p className="max-w-[712px] font-[family-name:var(--font-inter)] text-[15.68px] font-normal leading-[23.52px] text-[#56697A]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
