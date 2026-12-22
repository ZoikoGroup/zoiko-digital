"use client";

import React from "react";
import Link from "next/link";
import { SERVICE_SECTIONS, WEB_MOBILE_CARDS } from "./data";

interface ServiceDeepDivesSectionProps {
  onNavigateToSection: (anchorId: string) => void;
  onDiscussService: (serviceValue: string) => void;
}

export default function ServiceDeepDivesSection({
  onNavigateToSection,
  onDiscussService,
}: ServiceDeepDivesSectionProps) {
  return (
    <div className="w-full">
      {SERVICE_SECTIONS.map((service) => (
        <section
          key={service.id}
          id={service.id}
          className={`w-full border-b border-[#E1E8E8] py-12 lg:py-[58px] ${
            service.tintedBackground ? "bg-[#E5F1F1]" : "bg-white"
          }`}
        >
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,645fr)_minmax(0,461fr)] lg:gap-[46px]">
              {/* Left Column */}
              <div className="flex flex-col">
                <div>
                  <span
                    className={`inline-flex h-[29.28px] items-center gap-[8px] rounded-full border border-[#CDD9D8] px-[12px] ${
                      service.tintedBackground ? "bg-white/70" : "bg-white"
                    }`}
                  >
                    <img
                      src={service.badgeIcon}
                      alt=""
                      width={14}
                      height={14}
                      className="h-[14px] w-[14px]"
                    />
                    <span className="font-[family-name:var(--font-jakarta)] text-[11.52px] font-bold uppercase leading-[17.28px] tracking-[0.08em] text-[#0E8C7F]">
                      {service.badgeLabel}
                    </span>
                  </span>
                </div>

                <h2 className="pt-[14px] max-w-[530px] font-[family-name:var(--font-jakarta)] text-[26px] font-bold leading-[1.2] text-[#19233A] sm:text-[31.2px] sm:leading-[37.44px]">
                  {service.title}
                </h2>

                <p className="pt-[12px] max-w-[636px] font-[family-name:var(--font-inter)] text-[16.8px] font-normal leading-[25.2px] text-[#56697A]">
                  {service.subtitle}
                </p>

                {/* The buyer need */}
                <div className="pt-[22px]">
                  <div
                    className={`rounded-r-[8px] border-l-4 border-[#10A99A] px-[18px] py-[16px] ${
                      service.tintedBackground ? "bg-white/65" : "bg-[#F3F8F7]"
                    }`}
                  >
                    <p className="font-[family-name:var(--font-inter)] text-[13.12px] font-bold uppercase leading-[19.68px] tracking-[0.05em] text-[#19233A]">
                      The buyer need
                    </p>
                    <p className="pt-[3px] max-w-[605px] font-[family-name:var(--font-inter)] text-[15.2px] leading-[22.8px] text-[#56697A]">
                      {service.buyerNeed}
                    </p>
                  </div>
                </div>

                {/* Typical workstreams */}
                <h3 className="pt-[26px] font-[family-name:var(--font-jakarta)] text-[13.12px] font-bold uppercase leading-[15.74px] tracking-[0.06em] text-[#19233A]">
                  Typical workstreams
                </h3>

                <div className="mt-[12px] grid grid-cols-1 gap-[14px] sm:grid-cols-2">
                  {service.workstreams.map((ws) => (
                    <div
                      key={ws.title}
                      className="rounded-[8px] border border-[#E1E8E8] bg-white px-[16px] py-[15px]"
                    >
                      <h4 className="pb-[5px] font-[family-name:var(--font-jakarta)] text-[14.72px] font-bold leading-[22.08px] text-[#19233A]">
                        {ws.title}
                      </h4>
                      <p className="font-[family-name:var(--font-inter)] text-[13.76px] leading-[24px] text-[#56697A]">
                        {ws.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Potential outputs */}
                <div className="pt-[20px]">
                  <p className="font-[family-name:var(--font-inter)] text-[13.12px] font-bold uppercase leading-[19.68px] tracking-[0.05em] text-[#19233A]">
                    Potential outputs
                  </p>
                  <p className="pt-[6px] font-[family-name:var(--font-inter)] text-[15.04px] leading-[22.56px] text-[#56697A]">
                    {service.outputs}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-[12px] pt-[24px]">
                  <button
                    type="button"
                    onClick={() =>
                      onDiscussService(service.inquiryServiceValue)
                    }
                    style={{
                      background:
                        "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                    }}
                    className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
                  >
                    {service.ctaLabel}
                  </button>

                  <Link
                    href="/request-a-demo"
                    className="inline-flex items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-[#0B6F64] transition-colors hover:border-[#0E8C7F] hover:bg-white"
                  >
                    Request a demo
                  </Link>
                </div>

                {/* Related links */}
                <p className="pt-[20px] font-[family-name:var(--font-inter)] text-[14.08px] leading-[21.12px] text-[#56697A]">
                  <strong className="font-bold text-[#19233A]">Related:</strong>{" "}
                  {service.relatedItems.map((rel) => (
                    <React.Fragment key={rel.label}>
                      {rel.href ? (
                        <Link
                          href={rel.href}
                          className="font-semibold text-[#0B6F64] hover:underline"
                        >
                          {rel.label}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigateToSection(rel.anchorId!)}
                          className="cursor-pointer font-semibold text-[#0B6F64] hover:underline"
                        >
                          {rel.label}
                        </button>
                      )}
                      {rel.suffix}
                    </React.Fragment>
                  ))}
                </p>
              </div>

              {/* Right Sidebar */}
              <aside className="flex flex-col gap-[16px]">
                <div className="rounded-[12px] border border-[#E1E8E8] bg-white px-[20px] py-[18px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
                  <h4 className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[14.98px] tracking-[0.06em] text-[#19233A]">
                    What to bring · dependencies
                  </h4>
                  <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[14.08px] leading-[21.12px] text-[#56697A]">
                    {service.whatToBring}
                  </p>
                </div>

                <div
                  className={`rounded-[12px] border border-[#E1E8E8] px-[20px] py-[18px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] ${
                    service.tintedBackground ? "bg-white/60" : "bg-[#F3F8F7]"
                  }`}
                >
                  <h4 className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[14.98px] tracking-[0.06em] text-[#56697A]">
                    Scope boundaries
                  </h4>
                  <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[14.08px] leading-[21.12px] text-[#56697A]">
                    {service.scopeBoundaries}
                  </p>
                </div>

                <div className="px-4 py-2 sm:px-[36px] sm:py-[16px]">
                  <figure
                    className="relative overflow-hidden rounded-[12px] border border-[#E1E8E8]"
                    style={{
                      background:
                        "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                    }}
                  >
                    <img
                      src={service.image}
                      alt={service.imageAlt}
                      className="h-[420px] w-full object-cover sm:h-[510px]"
                    />
                    {service.imageCaption && (
                      <figcaption
                        className="absolute inset-x-0 bottom-0 px-[14px] pt-[18px] pb-[9px] font-[family-name:var(--font-inter)] text-[11.2px] leading-[16.8px] text-[#EAFAF6]"
                        style={{
                          background:
                            "linear-gradient(0deg, rgba(13, 30, 45, 0.72) 0%, rgba(13, 30, 45, 0) 100%)",
                        }}
                      >
                        {service.imageCaption}
                      </figcaption>
                    )}
                  </figure>
                </div>
              </aside>
            </div>

            {/* Web & Mobile Experiences Dark Spotlight inside Custom Enterprise */}
            {service.includeWebMobileSpotlight && (
              <div
                id="web-app-development"
                className="mt-[30px] rounded-[16px] bg-[#1E1A4D] px-6 py-8 sm:px-[32px] sm:py-[34px]"
              >
                <div className="grid grid-cols-1 items-center gap-[30px] lg:grid-cols-[minmax(0,598fr)_minmax(0,460fr)]">
                  <div>
                    <h3 className="font-[family-name:var(--font-jakarta)] text-[21.6px] font-bold leading-[25.92px] text-white">
                      Design and build web and mobile experiences
                    </h3>
                    <p className="pt-[10px] font-[family-name:var(--font-inter)] text-[16px] leading-[24px] text-[#AEB8D6]">
                      Explore websites, customer portals, commerce and custom
                      applications designed for specific user needs and
                      business workflows.
                    </p>
                  </div>

                  <div
                    className="overflow-hidden rounded-[12px] border border-white/16"
                    style={{
                      background:
                        "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                    }}
                  >
                    <img
                      src="/images/services-solutions/service-web-mobile-portal.jpg"
                      alt="One responsive portal across devices"
                      className="h-[240px] w-full object-cover sm:h-[285px]"
                    />
                  </div>
                </div>

                <div className="mt-[22px] grid grid-cols-1 gap-[16px] md:grid-cols-2">
                  {WEB_MOBILE_CARDS.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-[8px] border border-white/12 bg-white/5 px-[18px] py-[16px]"
                    >
                      <h4 className="pb-[5px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white">
                        {card.title}
                      </h4>
                      <p className="font-[family-name:var(--font-inter)] text-[13.92px] leading-[24px] text-[#AEB8D6]">
                        {card.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-[12px] pt-[22px]">
                  <button
                    type="button"
                    onClick={() =>
                      onDiscussService("Web & Application Development")
                    }
                    style={{
                      background:
                        "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                    }}
                    className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
                  >
                    Discuss web or application development
                  </button>

                  <Link
                    href="/request-a-demo"
                    className="inline-flex items-center justify-center rounded-[8px] border-2 border-white/40 px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-[#BFF2E8] transition-colors hover:border-[#BFF2E8]"
                  >
                    Request a demo
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
