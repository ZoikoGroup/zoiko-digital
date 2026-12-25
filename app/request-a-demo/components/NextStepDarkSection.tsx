"use client";

import React from "react";

interface NextStepDarkSectionProps {
  onRequestDemoClick: () => void;
}

export default function NextStepDarkSection({
  onRequestDemoClick,
}: NextStepDarkSectionProps) {
  return (
    <section className="w-full bg-[#1E1A4D] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[14px] text-center">
        <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#7FE9D6]">
          Next step
        </p>

        <h2 className="pt-[26px] font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] text-white sm:text-[35.2px] sm:leading-[42.24px]">
          Ready to discuss your digital requirements?
        </h2>

        <p className="mx-auto max-w-[525px] pt-[14px] pb-[26px] font-[family-name:var(--font-inter)] text-[16px] font-normal leading-[24px] text-[#AEB8D6]">
          Send a request and the team will review your goals and coordinate an
          appropriate next step.
        </p>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onRequestDemoClick}
            style={{
              background:
                "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
            }}
            className="inline-flex h-[48.8px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-opacity hover:opacity-95"
          >
            Request a demo
          </button>
        </div>
      </div>
    </section>
  );
}
