"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  QUOTE_BUDGET_OPTIONS,
  QUOTE_SERVICE_OPTIONS,
  QuoteIntent,
} from "./data";

interface RequestQuoteSectionProps {
  intent: QuoteIntent;
  onIntentChange: (intent: QuoteIntent) => void;
  serviceInterest: string;
  onServiceInterestChange: (value: string) => void;
  projectDetails: string;
  onProjectDetailsChange: (value: string) => void;
}

export default function RequestQuoteSection({
  intent,
  onIntentChange,
  serviceInterest,
  onServiceInterestChange,
  projectDetails,
  onProjectDetailsChange,
}: RequestQuoteSectionProps) {
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("Prefer not to say");
  const [location, setLocation] = useState("");
  const [keepUpdated, setKeepUpdated] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (
      !fullName.trim() ||
      !workEmail.trim() ||
      !company.trim() ||
      !serviceInterest
    ) {
      setErrorMessage("Please complete all required fields before submitting.");
      return;
    }

    setSubmitted(true);
  };

  return (
    <section
      id="request-quote"
      className="w-full scroll-mt-[84px] bg-white py-[80px]"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-[36px] px-[24px] lg:grid-cols-[461.66px_1fr] lg:gap-[44px]">
        {/* Left Info + Tall Portrait Image */}
        <div>
          <p className="pt-[12px] font-[family-name:var(--font-jakarta)] text-[16px] font-bold uppercase leading-[24px] tracking-[0.09em] text-[#56697A]">
            Request a quote
          </p>

          <h2 className="mt-[4px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] text-[#19233A] sm:text-[33.6px]">
            Request a quote
          </h2>

          <p className="mt-[12px] font-[family-name:var(--font-inter)] text-[16px] font-normal leading-[24px] text-[#56697A]">
            Tell us about your project and we’ll prepare a tailored quote. No
            account, payment or marketing sign-up is required.
          </p>

          <figure className="mt-[18px] px-[12px] pb-[16px] sm:px-[32px] lg:px-[20px]">
            <div
              className="overflow-hidden rounded-[12px] border border-[#E1E8E8]"
              style={{
                background:
                  "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
              }}
            >
              <img
                src="/images/pricing-packages/quote-consultant-planning.jpg"
                alt="Consultant preparing a tailored project quote"
                className="h-[380px] w-full object-cover object-top lg:h-[820px]"
              />
            </div>
          </figure>
        </div>

        {/* Right Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[16px] border border-[#E1E8E8] bg-white p-[24px] shadow-[0_2px_6px_rgba(17,42,40,0.06),0_6px_20px_rgba(17,42,40,0.08)] sm:p-[30px]"
        >
          <h3 className="font-[family-name:var(--font-jakarta)] text-[19.2px] font-bold leading-[23.04px] text-[#19233A]">
            Quote request
          </h3>
          <p className="mt-[6px] font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[21.6px] text-[#56697A]">
            A quote is not an order, payment or signed contract.
          </p>

          {/* What would you like to do */}
          <fieldset className="mt-[18px]">
            <legend className="mb-[10px] font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]">
              What would you like to do?{" "}
              <span className="font-bold text-[#B4232A]">(Required)</span>
            </legend>

            <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
              {(
                [
                  {
                    value: "Request a quote",
                    subtitle: "A new project or package.",
                  },
                  {
                    value: "Discuss expansion",
                    subtitle: "Grow an existing service.",
                  },
                ] as const
              ).map((option) => {
                const isSelected = intent === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onIntentChange(option.value);
                      setSubmitted(false);
                    }}
                    className={`cursor-pointer rounded-[12px] border-[1.5px] px-[15px] py-[13px] text-left transition-colors ${
                      isSelected
                        ? "border-[#0E8C7F] bg-[#E5F1F1]"
                        : "border-[#CDD9D8] bg-white hover:border-[#0E8C7F]"
                    }`}
                  >
                    <p className="font-[family-name:var(--font-jakarta)] text-[14.72px] font-bold leading-[22.08px] text-[#19233A]">
                      {option.value}
                    </p>
                    <p className="mt-[2px] font-[family-name:var(--font-inter)] text-[12.48px] font-normal leading-[24px] text-[#56697A]">
                      {option.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Full name */}
          <div className="mt-[18px]">
            <label
              htmlFor="quote-full-name"
              className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
            >
              Full name{" "}
              <span className="font-bold text-[#B4232A]">(Required)</span>
            </label>
            <input
              id="quote-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setSubmitted(false);
              }}
              className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.2px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
            />
          </div>

          {/* Work email + Company */}
          <div className="mt-[16px] grid grid-cols-1 gap-[16px] sm:grid-cols-2">
            <div>
              <label
                htmlFor="quote-work-email"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Work email{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <input
                id="quote-work-email"
                type="email"
                required
                value={workEmail}
                onChange={(e) => {
                  setWorkEmail(e.target.value);
                  setSubmitted(false);
                }}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.2px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
              />
            </div>

            <div>
              <label
                htmlFor="quote-company"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Company{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <input
                id="quote-company"
                type="text"
                required
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  setSubmitted(false);
                }}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.2px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
              />
            </div>
          </div>

          {/* Service interest + Project budget */}
          <div className="mt-[16px] grid grid-cols-1 gap-[16px] sm:grid-cols-2">
            <div>
              <label
                htmlFor="quote-service"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Service interest{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <div className="relative">
                <select
                  id="quote-service"
                  required
                  value={serviceInterest}
                  onChange={(e) => {
                    onServiceInterestChange(e.target.value);
                    setSubmitted(false);
                  }}
                  className="h-[46px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[38px] font-[family-name:var(--font-inter)] text-[15.2px] text-black outline-none transition-colors focus:border-[#0E8C7F]"
                >
                  <option value="">Select a service</option>
                  {QUOTE_SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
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

            <div>
              <label
                htmlFor="quote-budget"
                className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
              >
                Project budget{" "}
                <span className="text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
                  (optional)
                </span>
              </label>
              <div className="relative">
                <select
                  id="quote-budget"
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setSubmitted(false);
                  }}
                  className="h-[46px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[38px] font-[family-name:var(--font-inter)] text-[15.2px] text-black outline-none transition-colors focus:border-[#0E8C7F]"
                >
                  {QUOTE_BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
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
          </div>

          {/* Project details */}
          <div className="mt-[16px]">
            <label
              htmlFor="quote-details"
              className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
            >
              Project details{" "}
              <span className="text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
                (optional)
              </span>
            </label>
            <textarea
              id="quote-details"
              maxLength={2000}
              placeholder="Describe your goals, scope or timeline."
              value={projectDetails}
              onChange={(e) => {
                onProjectDetailsChange(e.target.value);
                setSubmitted(false);
              }}
              className="h-[100px] w-full resize-y rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white p-[11px_13px] font-[family-name:var(--font-inter)] text-[15.2px] text-[#19233A] placeholder:text-[#757575] outline-none transition-colors focus:border-[#0E8C7F]"
            />
            <p className="mt-[6px] text-right font-[family-name:var(--font-inter)] text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
              {projectDetails.length.toLocaleString()} / 2,000 characters
            </p>
          </div>

          {/* Business location */}
          <div className="mt-[16px]">
            <label
              htmlFor="quote-location"
              className="mb-[6px] block font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#19233A]"
            >
              Business location{" "}
              <span className="text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
                (optional)
              </span>
            </label>
            <input
              id="quote-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setSubmitted(false);
              }}
              className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.2px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
            />
          </div>

          {/* Privacy box */}
          <div className="mt-[16px] rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[14px] py-[12px]">
            <p className="font-[family-name:var(--font-inter)] text-[13.12px] font-normal leading-[20.34px] text-[#56697A]">
              We use your information to respond to your request. See our{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
              >
                Privacy Policy
              </Link>
              . Do not include passwords, payment details or sensitive records.
            </p>
          </div>

          {/* Updates Checkbox */}
          <div className="flex items-start gap-[12px] py-[18px]">
            <input
              id="quote-updates"
              type="checkbox"
              checked={keepUpdated}
              onChange={(e) => setKeepUpdated(e.target.checked)}
              className="mt-[2px] h-[20px] w-[20px] shrink-0 cursor-pointer rounded-[2px] border border-[#767676] accent-[#0E8C7F]"
            />
            <label
              htmlFor="quote-updates"
              className="cursor-pointer font-[family-name:var(--font-inter)] text-[13.76px] font-medium leading-[20.64px] text-[#56697A]"
            >
              Keep me updated with relevant Zoiko Digital insights. (Optional —
              not required for your quote.)
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex h-[45.5px] w-full cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
            style={{
              background:
                "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
            }}
          >
            Request a quote
          </button>

          <p className="mt-[10px] text-center font-[family-name:var(--font-inter)] text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
            This is not an order, payment, approved price or signed contract.
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-[12px] rounded-[8px] border border-[#F5C2C7] bg-[#FFF5F5] px-[14px] py-[10px] font-[family-name:var(--font-inter)] text-[14px] text-[#B4232A]"
            >
              {errorMessage}
            </p>
          )}

          {submitted && (
            <p
              role="status"
              className="mt-[12px] rounded-[8px] border border-[#BFE3DC] bg-[#E5F1F1] px-[14px] py-[10px] font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#0C5F57]"
            >
              Thank you, {fullName}. Your {intent.toLowerCase()} inquiry for{" "}
              {serviceInterest} has been recorded. Our commercial team will
              respond to {workEmail}.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
