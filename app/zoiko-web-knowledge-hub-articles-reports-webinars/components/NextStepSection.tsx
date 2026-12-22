"use client";

import React from "react";
import Link from "next/link";

export default function NextStepSection() {
  return (
    <section className="w-full bg-[#F3F8F7] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        {/* Header */}
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Next step
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Put relevant insights into action
          </h2>
        </div>

        {/* Cards */}
        <div className="mt-[42px] grid grid-cols-1 gap-[24px] lg:grid-cols-2">
          {/* Card 1 */}
          <div className="flex flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Ready to explore a project?
            </h3>
            <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
              See how these topics map to services, or discuss your goals with
              the team.
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-[10px] pt-[18px]">
              <Link
                href="/services-solutions"
                style={{
                  background:
                    "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                }}
                className="inline-flex items-center justify-center rounded-[8px] border-2 border-transparent px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-white transition-opacity hover:opacity-95"
              >
                Explore related services
              </Link>
              <Link
                href="/request-a-demo"
                className="inline-flex items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
              >
                Request a demo
              </Link>
            </div>
          </div>

          {/* Card 2 */}
          <div className="flex flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Need help with an existing service?
            </h3>
            <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
              Existing customers can reach support without submitting a sales
              request.
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-[10px] pt-[18px]">
              <Link
                href="/help-support"
                className="inline-flex items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
              >
                Visit Help &amp; Support
              </Link>
              <Link
                href="/industry-focused-digital-solutions-zoiko-web-services"
                className="inline-flex items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-[#F3F8F7]"
              >
                Browse industries
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
