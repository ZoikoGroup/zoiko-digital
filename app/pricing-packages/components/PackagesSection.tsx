"use client";

import { useState } from "react";
import {
  BUYER_SEGMENTS,
  BuyerSegment,
  CURRENCIES,
  CurrencyCode,
  PACKAGE_TIERS,
} from "./data";

interface PackagesSectionProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onRequestPackageQuote: (servicePrefill: string) => void;
}

export default function PackagesSection({
  currency,
  onCurrencyChange,
  onRequestPackageQuote,
}: PackagesSectionProps) {
  const [activeSegment, setActiveSegment] = useState<BuyerSegment | null>(null);
  const currencyInfo =
    CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];

  const formatExamplePrice = (usdAmount: number) => {
    const converted = Math.round((usdAmount * currencyInfo.rateFromUsd) / 10) * 10;
    return `${currencyInfo.symbol}${converted.toLocaleString()}`;
  };

  return (
    <section id="packages" className="w-full scroll-mt-[84px] bg-white py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[12px]">
        <div className="mx-auto max-w-[646px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Packages
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px]">
            Choose a starting point
          </h2>
          <p className="mt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Prices and availability depend on the confirmed scope and market.
            Mid-market and enterprise are consultation-led.
          </p>
        </div>

        {/* Design preview banner */}
        <div className="mx-auto mt-[38px] flex max-w-[900px] items-start gap-[10px] rounded-[12px] border border-[#F1D9A0] bg-[#FFF7E6] px-[16px] py-[14px]">
          <img
            src="/images/pricing-packages/icon-design-preview.svg"
            alt=""
            aria-hidden="true"
            className="mt-[1px] h-[19px] w-[19px] shrink-0"
          />
          <p className="font-[family-name:var(--font-inter)] text-[14.08px] font-normal leading-[21.12px] text-[#6B5418]">
            <strong className="font-bold">Design preview.</strong> Figures
            marked “Example” are unconfirmed placeholders for layout only —{" "}
            <em>not published prices</em>. On the live page, amounts appear only
            after finance approval; otherwise the card shows “Request a quote.”
            An estimate is indicative and is never an order, payment or binding
            offer.
          </p>
        </div>

        {/* Controls Bar */}
        <div className="mt-[32px] flex flex-wrap items-center justify-between gap-[16px]">
          <div className="flex items-center gap-[10px]">
            <label
              htmlFor="display-currency"
              className="font-[family-name:var(--font-inter)] text-[13.6px] font-bold leading-[20.4px] text-[#56697A]"
            >
              Display currency
            </label>
            <div className="relative">
              <select
                id="display-currency"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="h-[42px] min-w-[187px] appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[36px] font-[family-name:var(--font-inter)] text-[14.72px] font-semibold text-black outline-none transition-colors focus:border-[#0E8C7F]"
              >
                {CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
              <img
                src="/images/pricing-packages/icon-select-chevron.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[14px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
              />
            </div>
          </div>

          <nav
            aria-label="Jump to buyer segment"
            className="flex flex-wrap items-center gap-[8px]"
          >
            {BUYER_SEGMENTS.map((segment) => {
              const isSelected = activeSegment === segment;
              return (
                <button
                  key={segment}
                  type="button"
                  onClick={() =>
                    setActiveSegment((prev) =>
                      prev === segment ? null : segment
                    )
                  }
                  className={`cursor-pointer rounded-full border-[1.5px] px-[16px] py-[8px] font-[family-name:var(--font-inter)] text-[13.76px] font-semibold leading-[20.64px] transition-colors ${
                    isSelected
                      ? "border-[#0E8C7F] bg-[#E5F1F1] text-[#0C5F57]"
                      : "border-[#CDD9D8] bg-white text-[#19233A] hover:border-[#0E8C7F]"
                  }`}
                >
                  {segment}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 4 Package Cards */}
        <div className="mt-[28px] grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-4">
          {PACKAGE_TIERS.map((tier) => {
            const isSegmentHighlighted =
              activeSegment !== null && tier.segment === activeSegment;
            const isDimmed =
              activeSegment !== null && tier.segment !== activeSegment;

            return (
              <article
                key={tier.id}
                className={`flex flex-col rounded-[12px] bg-white px-[22px] py-[26px] transition-all ${
                  isSegmentHighlighted || tier.highlighted
                    ? "border border-[#10A99A] shadow-[0_2px_6px_rgba(17,42,40,0.06),0_6px_20px_rgba(17,42,40,0.08)]"
                    : "border border-[#E1E8E8] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
                } ${isDimmed ? "opacity-65" : ""}`}
              >
                <p className="pb-[8px] font-[family-name:var(--font-inter)] text-[11.2px] font-extrabold uppercase leading-[16.8px] tracking-[0.06em] text-[#0E8C7F]">
                  {tier.segmentLabel}
                </p>

                <h3 className="font-[family-name:var(--font-jakarta)] text-[20px] font-bold leading-[24px] text-[#19233A]">
                  {tier.name}
                </h3>

                <p className="pt-[6px] pb-[16px] font-[family-name:var(--font-inter)] text-[14.08px] font-normal leading-[21.12px] text-[#56697A]">
                  {tier.description}
                </p>

                {/* Price row */}
                <div className="min-h-[49.59px]">
                  {tier.baseUsdPrice !== null ? (
                    <div className="flex flex-wrap items-baseline gap-[6px]">
                      <span className="font-[family-name:var(--font-jakarta)] text-[30.4px] font-extrabold leading-[45.6px] text-[#19233A]">
                        {formatExamplePrice(tier.baseUsdPrice)}
                      </span>
                      <span className="font-[family-name:var(--font-inter)] text-[13.12px] font-bold leading-[19.68px] text-[#56697A]">
                        {currency}
                      </span>
                      <span className="rounded-full bg-[#EFE6C9] px-[8px] py-[3px] font-[family-name:var(--font-inter)] text-[9.92px] font-extrabold uppercase leading-[14.88px] tracking-[0.05em] text-[#6B5418]">
                        Example
                      </span>
                    </div>
                  ) : (
                    <p className="font-[family-name:var(--font-jakarta)] text-[21.6px] font-extrabold leading-[32.4px] text-[#0C5F57]">
                      {tier.priceHeading}
                    </p>
                  )}
                </div>

                <p className="pb-[6px] font-[family-name:var(--font-inter)] text-[13.12px] font-normal leading-[19.68px] text-[#56697A]">
                  {tier.feeNote}
                </p>

                {/* Feature list */}
                <div className="mt-[14px] flex-1 border-t border-[#E1E8E8] py-[16px]">
                  <ul className="flex flex-col gap-[9px]">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="relative pl-[24px] font-[family-name:var(--font-inter)] text-[14.08px] font-normal leading-[21.12px] text-[#19233A]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-[3px] flex h-[16px] w-[16px] items-center justify-center rounded-full border border-[#10A99A] bg-[#E5F1F1]"
                        >
                          <span className="h-[6px] w-[6px] rounded-full bg-[#0E8C7F]" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="pt-[12px] pb-[16px] font-[family-name:var(--font-inter)] text-[12.48px] font-normal italic leading-[18.72px] text-[#56697A]">
                  {tier.disclaimer}
                </p>

                <button
                  type="button"
                  onClick={() => onRequestPackageQuote(tier.servicePrefill)}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[8px] px-[22px] py-[11px] text-center font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[19px] text-white transition-opacity hover:opacity-95"
                  style={{
                    background:
                      "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                  }}
                >
                  {tier.ctaLabel}
                </button>
              </article>
            );
          })}
        </div>

        {/* Bottom Info Banner */}
        <div className="mt-[30px] flex flex-col items-start gap-[16px] rounded-[12px] border border-[#CCE7E1] bg-[#E5F1F1] px-[24px] py-[22px] sm:flex-row">
          <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-white">
            <img
              src="/images/pricing-packages/icon-price-includes.svg"
              alt=""
              aria-hidden="true"
              className="h-[21px] w-[21px]"
            />
          </div>
          <div>
            <h3 className="font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-[#19233A]">
              What a price includes — and what a quote confirms
            </h3>
            <p className="mt-[6px] font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[23.04px] text-[#56697A]">
              Your quote confirms the deliverables, applicable fees, payment
              schedule, taxes and remaining commercial terms. Estimates are
              indicative and are not a binding quote.
            </p>
            <p className="mt-[6px] font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[23.04px] text-[#56697A]">
              Recurring hosting, usage, third-party licenses and tax treatment
              are confirmed in your quote. This page is not a checkout — there
              is no payment, subscription activation or price lock here.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
