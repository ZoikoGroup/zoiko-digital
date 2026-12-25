"use client";

import React, { useState } from "react";
import { SUPPORT_FAQS } from "./data";

export default function SupportFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 py-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Questions
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Support FAQ
          </h2>
        </div>

        <div className="mx-auto mt-[42px] flex max-w-[820px] flex-col gap-[12px]">
          {SUPPORT_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="rounded-[12px] border border-[#E1E8E8] bg-white shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-[24px] py-[20px] text-left"
                >
                  <span className="font-[family-name:var(--font-jakarta)] text-[16.32px] font-bold leading-[24.48px] text-[#19233A]">
                    {item.question}
                  </span>
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#CDD9D8]">
                    <img
                      src="/images/help-support/icon-faq-plus.svg"
                      alt=""
                      width={14}
                      height={14}
                      className={`h-[14px] w-[14px] transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-[24px] pb-[22px]">
                    <p className="max-w-[725px] font-[family-name:var(--font-inter)] text-[15.52px] font-normal leading-[23.28px] text-[#56697A]">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Security reminder */}
        <div className="mx-auto mt-[18px] flex max-w-[820px] items-start gap-[9px] rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[16px] py-[12px]">
          <img
            src="/images/help-support/icon-faq-shield.svg"
            alt=""
            width={17}
            height={17}
            className="mt-[2px] h-[17px] w-[17px] shrink-0"
          />
          <p className="font-[family-name:var(--font-inter)] text-[13.44px] leading-[20.16px] text-[#56697A]">
            For your security, never share passwords, one-time codes, API keys
            or full payment details in a support request. We will never ask for
            them in this form.
          </p>
        </div>
      </div>
    </section>
  );
}
