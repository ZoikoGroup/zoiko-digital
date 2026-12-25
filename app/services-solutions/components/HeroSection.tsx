"use client";

import React from "react";
import Link from "next/link";

interface HeroSectionProps {
  onExploreSolutions: () => void;
}

export default function HeroSection({ onExploreSolutions }: HeroSectionProps) {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(118deg, #15294D 0%, #0E4A63 44%, #0E8C7F 80%, #14C6A4 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 88% -10%, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0) 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 py-12 lg:py-[66px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,596fr)_minmax(0,508fr)] lg:gap-[48px]">
          <div className="flex flex-col">
            <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#9FF0DF]">
              Services &amp; Solutions
            </p>

            <h1 className="pt-[14px] max-w-[556px] font-[family-name:var(--font-jakarta)] text-[34px] font-extrabold leading-[1.2] tracking-[-0.01em] text-white sm:text-[42px] lg:text-[49.6px] lg:leading-[59.52px]">
              Digital services built around your business goals
            </h1>

            <p className="pt-[18px] max-w-[577px] font-[family-name:var(--font-inter)] text-[17.6px] font-normal leading-[26.4px] text-[#DFF2EF]">
              Explore cloud, digital transformation, compliance, creative and
              custom delivery services. Identify the right starting point for
              your organization, then discuss the scope, requirements and next
              steps.
            </p>

            <div className="flex flex-wrap items-center gap-[14px] pt-[28px]">
              <button
                type="button"
                onClick={onExploreSolutions}
                className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-white/55 px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-white/10"
              >
                Explore solutions
              </button>

              <Link
                href="/request-a-demo"
                className="inline-flex items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-[#0B6F64]"
              >
                Request a demo
              </Link>
            </div>
          </div>

          <div className="w-full">
            <div
              className="overflow-hidden rounded-[16px] border border-white/18 shadow-[0_18px_50px_rgba(15,35,55,0.14)]"
              style={{
                background: "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
              }}
            >
              <img
                src="/images/services-solutions/services-hero-roadmap.jpg"
                alt="Digital services roadmap discussion"
                className="h-[260px] w-full object-cover sm:h-[330px] lg:h-[379px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
