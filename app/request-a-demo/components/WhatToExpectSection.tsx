"use client";

import React from "react";
import { WHAT_TO_EXPECT_STEPS } from "./data";

export default function WhatToExpectSection() {
  return (
    <section
      id="what-to-expect"
      className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-14 lg:py-[80px]"
    >
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            What to expect
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            What happens after you request a demo?
          </h2>
        </div>

        <div className="mt-[44px] grid grid-cols-1 gap-[24px] md:grid-cols-3">
          {WHAT_TO_EXPECT_STEPS.map((step) => (
            <article
              key={step.title}
              className="flex h-full flex-col rounded-[12px] border border-[#E1E8E8] bg-white px-[24px] py-[26px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
            >
              <img
                src={step.icon}
                alt=""
                width={42}
                height={42}
                className="h-[42px] w-[42px]"
              />

              <h3 className="pt-[16px] font-[family-name:var(--font-jakarta)] text-[17.28px] font-bold leading-[20.74px] text-[#19233A]">
                {step.title}
              </h3>

              <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[15.04px] font-normal leading-[22.56px] text-[#56697A]">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
