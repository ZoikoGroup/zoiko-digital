"use client";

import React from "react";
import { HOW_WE_WORK_STEPS } from "./data";

export default function HowWeWorkSection() {
  return (
    <section className="w-full bg-[#1E1A4D] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.64px] font-bold uppercase leading-[24.96px] tracking-[0.09em] text-[#AEB8D6]">
            How we work
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-white sm:text-[36px] sm:leading-[43.2px]">
            A delivery approach shaped by your requirements
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.64px] font-normal leading-[24.96px] text-[#AEB8D6]">
            Scope and responsibilities are documented in the agreement before
            delivery begins.
          </p>
        </div>

        <ol className="mt-[46px] grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-5">
          {HOW_WE_WORK_STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col rounded-[12px] border border-white/12 bg-white/5 px-[20px] py-[22px]"
            >
              <div
                className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] font-[family-name:var(--font-inter)] text-[16px] font-semibold text-[#E7EDF3]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E8C7F 0%, #14C6A4 100%)",
                }}
              >
                {step.number}
              </div>

              <h3 className="pt-[14px] font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-white">
                {step.title}
              </h3>

              <p className="pt-[6px] font-[family-name:var(--font-inter)] text-[13.92px] leading-[20.88px] text-[#AEB8D6]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-[30px] flex items-start gap-[16px] rounded-[12px] border border-white/12 bg-white/5 px-[24px] py-[20px]">
          <img
            src="/images/services-solutions/icon-discovery-shield.svg"
            alt=""
            width={26}
            height={26}
            className="mt-[2px] h-[26px] w-[26px] shrink-0"
          />
          <p className="max-w-[806px] font-[family-name:var(--font-inter)] text-[15.2px] leading-[22.8px] text-[#AEB8D6]">
            Discuss security, privacy, compliance and availability requirements
            during discovery. We make no generic SLA, uptime or around-the-clock
            commitment — scope and responsibilities are documented in the
            agreement.
          </p>
        </div>
      </div>
    </section>
  );
}
