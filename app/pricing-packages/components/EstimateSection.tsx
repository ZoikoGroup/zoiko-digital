"use client";

import { FormEvent, useState } from "react";
import {
  CURRENCIES,
  CurrencyCode,
  ESTIMATOR_PROJECT_TYPES,
  ESTIMATOR_SCALES,
} from "./data";

interface EstimateSectionProps {
  currency: CurrencyCode;
  onUseEstimateInQuote: (serviceInterest: string, detailsNote: string) => void;
}

interface ComputedEstimate {
  typeLabel: string;
  scaleLabel: string;
  minAmount: number;
  maxAmount: number;
  usersIncluded: number | null;
}

export default function EstimateSection({
  currency,
  onUseEstimateInQuote,
}: EstimateSectionProps) {
  const [projectTypeId, setProjectTypeId] = useState("");
  const [scaleId, setScaleId] = useState("");
  const [userCount, setUserCount] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState<ComputedEstimate | null>(null);

  const selectedType = ESTIMATOR_PROJECT_TYPES.find(
    (t) => t.id === projectTypeId
  );
  const currencyInfo =
    CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const scale = ESTIMATOR_SCALES.find((s) => s.id === scaleId);
    if (!selectedType || !scale) {
      setErrorMessage("Please select both a project type and a project scale.");
      return;
    }

    const parsedUsers =
      selectedType.requiresUsers && userCount.trim()
        ? Math.max(1, parseInt(userCount, 10) || 1)
        : null;
    const userAddon =
      parsedUsers && parsedUsers > 10 ? (parsedUsers - 10) * 65 : 0;

    const minUsd = Math.round(
      (selectedType.baseUsdMin * scale.multiplier + userAddon) / 50
    ) * 50;
    const maxUsd = Math.round(
      (selectedType.baseUsdMax * scale.multiplier + userAddon * 1.4) / 50
    ) * 50;

    setResult({
      typeLabel: selectedType.label,
      scaleLabel: scale.label,
      minAmount:
        Math.round((minUsd * currencyInfo.rateFromUsd) / 50) * 50,
      maxAmount:
        Math.round((maxUsd * currencyInfo.rateFromUsd) / 50) * 50,
      usersIncluded: parsedUsers,
    });
  };

  const handleReset = () => {
    setProjectTypeId("");
    setScaleId("");
    setUserCount("");
    setErrorMessage("");
    setResult(null);
  };

  return (
    <section className="w-full bg-white py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[12px]">
        <div className="mx-auto max-w-[646px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Estimate
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px]">
            Estimate your project cost
          </h2>
          <p className="mt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Choose the project details you know. You can request a custom quote
            if your requirements are not covered by the estimate.
          </p>
        </div>

        <div className="mt-[38px] grid grid-cols-1 gap-[34px] lg:grid-cols-2">
          {/* Left Form */}
          <form
            onSubmit={handleCalculate}
            noValidate
            className="flex flex-col rounded-[16px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
          >
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Project details
            </h3>
            <p className="mt-[4px] font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[21.6px] text-[#56697A]">
              Indicative only. Figures are example placeholders pending
              finance-approved rules.
            </p>

            {/* Project type */}
            <div className="mt-[18px]">
              <label
                htmlFor="estimate-project-type"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Project type
              </label>
              <div className="relative">
                <select
                  id="estimate-project-type"
                  value={projectTypeId}
                  onChange={(e) => {
                    setProjectTypeId(e.target.value);
                    setErrorMessage("");
                  }}
                  className="h-[46px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[38px] font-[family-name:var(--font-inter)] text-[15.2px] text-black outline-none transition-colors focus:border-[#0E8C7F]"
                >
                  <option value="">Select a project type</option>
                  {ESTIMATOR_PROJECT_TYPES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/pricing-packages/icon-select-chevron.svg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>

            {/* Project scale */}
            <div className="mt-[16px]">
              <label
                htmlFor="estimate-project-scale"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Project scale
              </label>
              <div className="relative">
                <select
                  id="estimate-project-scale"
                  value={scaleId}
                  onChange={(e) => {
                    setScaleId(e.target.value);
                    setErrorMessage("");
                  }}
                  className="h-[46px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[38px] font-[family-name:var(--font-inter)] text-[15.2px] text-black outline-none transition-colors focus:border-[#0E8C7F]"
                >
                  <option value="">Select a scale</option>
                  {ESTIMATOR_SCALES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/pricing-packages/icon-select-chevron.svg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>

            {/* Users / capacity */}
            <div className="mt-[16px]">
              <label
                htmlFor="estimate-users"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Users / capacity{" "}
                <span className="text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
                  (for web app or cloud)
                </span>
              </label>
              <input
                id="estimate-users"
                type="number"
                min={1}
                disabled={selectedType ? !selectedType.requiresUsers : true}
                placeholder={
                  selectedType?.requiresUsers
                    ? "Enter estimated user count (e.g. 25)"
                    : "Not required for this type"
                }
                value={
                  selectedType && !selectedType.requiresUsers ? "" : userCount
                }
                onChange={(e) => setUserCount(e.target.value)}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[13px] font-[family-name:var(--font-inter)] text-[15.2px] text-[#19233A] placeholder:text-[#757575] outline-none transition-colors focus:border-[#0E8C7F] disabled:cursor-not-allowed disabled:bg-white"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="mt-[12px] rounded-[8px] border border-[#F5C2C7] bg-[#FFF5F5] px-[12px] py-[8px] font-[family-name:var(--font-inter)] text-[13.5px] text-[#B4232A]"
              >
                {errorMessage}
              </p>
            )}

            <div className="mt-[16px] flex flex-wrap items-center gap-[10px]">
              <button
                type="submit"
                className="inline-flex h-[45.5px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
                style={{
                  background:
                    "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                }}
              >
                Calculate estimate
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-[45.5px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
              >
                Reset
              </button>
            </div>
          </form>

          {/* Right Result Dark Card */}
          <div className="flex flex-col rounded-[16px] bg-[#1E1A4D] p-[28px]">
            <div>
              <h3 className="font-[family-name:var(--font-jakarta)] text-[17.6px] font-bold leading-[21.12px] text-white">
                Estimate result
              </h3>

              {!result ? (
                <p className="mt-[6px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#AEB8D6]">
                  Enter your project details to estimate costs. No figure is
                  shown until you calculate.
                </p>
              ) : (
                <div className="mt-[10px] rounded-[12px] border border-white/15 bg-white/5 p-[16px]">
                  <div className="flex flex-wrap items-center justify-between gap-[8px]">
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#9FF0DF]">
                      {result.typeLabel} · {result.scaleLabel}
                      {result.usersIncluded
                        ? ` · ${result.usersIncluded} users`
                        : ""}
                    </span>
                    <span className="rounded-full bg-[#EFE6C9] px-[8px] py-[2px] font-[family-name:var(--font-inter)] text-[10px] font-extrabold uppercase tracking-[0.05em] text-[#6B5418]">
                      Example
                    </span>
                  </div>
                  <p className="mt-[8px] font-[family-name:var(--font-jakarta)] text-[28px] font-extrabold text-white">
                    {currencyInfo.symbol}
                    {result.minAmount.toLocaleString()} – {currencyInfo.symbol}
                    {result.maxAmount.toLocaleString()}{" "}
                    <span className="text-[14px] font-semibold text-[#AEB8D6]">
                      {currency}
                    </span>
                  </p>
                  <p className="mt-[4px] font-[family-name:var(--font-inter)] text-[13px] text-[#AEB8D6]">
                    Indicative placeholder range only — final scope and fees are
                    confirmed in your quote.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onUseEstimateInQuote(
                        result.typeLabel,
                        `Estimated configuration: ${result.typeLabel} (${result.scaleLabel})${
                          result.usersIncluded
                            ? `, ~${result.usersIncluded} users`
                            : ""
                        }. Indicative range: ${currencyInfo.symbol}${result.minAmount.toLocaleString()} - ${currencyInfo.symbol}${result.maxAmount.toLocaleString()} ${currency}.`
                      )
                    }
                    className="mt-[10px] cursor-pointer font-[family-name:var(--font-inter)] text-[13.5px] font-semibold text-[#9FF0DF] underline hover:text-white"
                  >
                    Use these details in a quote request →
                  </button>
                </div>
              )}
            </div>

            <figure className="mt-[20px] flex justify-center px-[8px] pb-[8px] sm:px-[28px]">
              <div
                className="relative w-full overflow-hidden rounded-[12px] border border-white/[0.16]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                }}
              >
                <img
                  src="/images/pricing-packages/estimate-planning-preview.jpg"
                  alt="Illustrative project estimate planning view"
                  className="h-[260px] w-full object-cover sm:h-[300px]"
                />
                <figcaption
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[44px]"
                  style={{
                    background:
                      "linear-gradient(0deg, rgba(13, 30, 45, 0.72) 0%, rgba(13, 30, 45, 0) 100%)",
                  }}
                />
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
