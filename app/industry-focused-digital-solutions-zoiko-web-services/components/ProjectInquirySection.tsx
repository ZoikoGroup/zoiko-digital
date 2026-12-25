"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  BUDGET_OPTIONS,
  INDUSTRY_DIRECTORY,
  SERVICE_INTEREST_OPTIONS,
} from "./data";

interface ProjectInquirySectionProps {
  industry: string;
  onIndustryChange: (value: string) => void;
}

export default function ProjectInquirySection({
  industry,
  onIndustryChange,
}: ProjectInquirySectionProps) {
  const [fullName, setFullName] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [company, setCompany] = useState("");
  const [serviceInterest, setServiceInterest] = useState("");
  const [budget, setBudget] = useState("Prefer not to say");
  const [details, setDetails] = useState("");
  const [keepUpdated, setKeepUpdated] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (
      !fullName.trim() ||
      !businessEmail.trim() ||
      !company.trim() ||
      !industry ||
      !serviceInterest
    ) {
      setErrorMessage("Please complete all required fields marked with *.");
      return;
    }

    setSubmitted(true);
  };

  return (
    <section
      id="project-inquiry"
      className="w-full scroll-mt-[84px] py-[80px]"
      style={{
        background: "linear-gradient(180deg, #E5F1F1 0%, #FFFFFF 100%)",
      }}
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-[40px] px-[24px] lg:grid-cols-[460px_1fr] lg:gap-[48px]">
        {/* Left Column */}
        <div>
          <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#0E8C7F]">
            Get in touch
          </p>

          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] text-[#19233A] sm:text-[36.8px]">
            Let’s discuss your industry requirements
          </h2>

          <p className="mt-[14px] font-[family-name:var(--font-inter)] text-[16.8px] font-normal leading-[25.2px] text-[#56697A]">
            Tell us what you are looking to achieve. Your details will be used
            to respond to your project inquiry.
          </p>

          <div className="mt-[28px] rounded-[12px] border border-[#E1E8E8] bg-white px-[24px] py-[22px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-[#19233A]">
              Prefer a different path?
            </h3>
            <p className="mt-[8px] font-[family-name:var(--font-inter)] text-[14.88px] font-normal leading-[25.3px] text-[#56697A]">
              Prefer a walkthrough?{" "}
              <Link
                href="/request-a-demo"
                className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
              >
                Request a demo
              </Link>
              .
              <br />
              Already a customer?{" "}
              <Link
                href="/help-support"
                className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
              >
                Visit Help &amp; Support
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Right Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[16px] border border-[#E1E8E8] bg-white p-[24px] shadow-[0_2px_6px_rgba(17,42,40,0.06),0_6px_20px_rgba(17,42,40,0.08)] sm:p-[32px]"
        >
          {/* Full Name */}
          <div>
            <label
              htmlFor="inquiry-full-name"
              className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
            >
              Full name <span className="text-[#B4232A]">*</span>
            </label>
            <input
              id="inquiry-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setSubmitted(false);
              }}
              className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
            />
          </div>

          {/* Business email + Company */}
          <div className="mt-[20px] grid grid-cols-1 gap-[18px] sm:grid-cols-2">
            <div>
              <label
                htmlFor="inquiry-email"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Business email <span className="text-[#B4232A]">*</span>
              </label>
              <input
                id="inquiry-email"
                type="email"
                required
                value={businessEmail}
                onChange={(e) => {
                  setBusinessEmail(e.target.value);
                  setSubmitted(false);
                }}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-company"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Company <span className="text-[#B4232A]">*</span>
              </label>
              <input
                id="inquiry-company"
                type="text"
                required
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  setSubmitted(false);
                }}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
              />
            </div>
          </div>

          {/* Industry + Service interest */}
          <div className="mt-[20px] grid grid-cols-1 gap-[18px] sm:grid-cols-2">
            <div>
              <label
                htmlFor="inquiry-industry"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Industry <span className="text-[#B4232A]">*</span>
              </label>
              <div className="relative">
                <select
                  id="inquiry-industry"
                  required
                  value={industry}
                  onChange={(e) => {
                    onIndustryChange(e.target.value);
                    setSubmitted(false);
                  }}
                  className="h-[47.5px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[40px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
                >
                  <option value="">Select an industry</option>
                  {INDUSTRY_DIRECTORY.map((item) => (
                    <option key={item.id} value={item.title}>
                      {item.title}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                <img
                  src="/images/industry/icon-select-chevron.svg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-service"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Service interest <span className="text-[#B4232A]">*</span>
              </label>
              <div className="relative">
                <select
                  id="inquiry-service"
                  required
                  value={serviceInterest}
                  onChange={(e) => {
                    setServiceInterest(e.target.value);
                    setSubmitted(false);
                  }}
                  className="h-[47.5px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[40px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
                >
                  <option value="">Select a service</option>
                  {SERVICE_INTEREST_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/industry/icon-select-chevron.svg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>
          </div>

          {/* Project budget */}
          <div className="mt-[20px]">
            <label
              htmlFor="inquiry-budget"
              className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
            >
              Project budget{" "}
              <span className="text-[13.12px] font-normal leading-[19.68px] text-[#56697A]">
                (optional)
              </span>
            </label>
            <div className="relative">
              <select
                id="inquiry-budget"
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  setSubmitted(false);
                }}
                className="h-[47.5px] w-full appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[14px] pr-[40px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <img
                src="/images/industry/icon-select-chevron.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
              />
            </div>
          </div>

          {/* Project details */}
          <div className="mt-[20px]">
            <label
              htmlFor="inquiry-details"
              className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
            >
              Project details{" "}
              <span className="text-[13.12px] font-normal leading-[19.68px] text-[#56697A]">
                (optional)
              </span>
            </label>
            <textarea
              id="inquiry-details"
              maxLength={2000}
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                setSubmitted(false);
              }}
              className="h-[120px] w-full resize-y rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white p-[12px_14px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] outline-none transition-colors focus:border-[#0E8C7F]"
            />
            <p className="mt-[6px] text-right font-[family-name:var(--font-inter)] text-[12.8px] font-normal leading-[19.2px] text-[#56697A]">
              {details.length.toLocaleString()} / 2,000 characters
            </p>
          </div>

          {/* Privacy Callout */}
          <div className="mt-[20px] rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[14px] py-[12px]">
            <p className="font-[family-name:var(--font-inter)] text-[13.12px] font-normal leading-[20.34px] text-[#56697A]">
              See our{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
              >
                Privacy Policy
              </Link>{" "}
              for information about how your details are handled. Do not include
              account credentials, health records or other sensitive
              information.
            </p>
          </div>

          {/* Consent Checkbox */}
          <div className="flex items-start gap-[12px] py-[20px]">
            <input
              id="inquiry-updates"
              type="checkbox"
              checked={keepUpdated}
              onChange={(e) => setKeepUpdated(e.target.checked)}
              className="mt-[2px] h-[20px] w-[20px] shrink-0 cursor-pointer rounded-[2px] border border-[#767676] accent-[#0E8C7F]"
            />
            <label
              htmlFor="inquiry-updates"
              className="cursor-pointer font-[family-name:var(--font-inter)] text-[14.08px] font-medium leading-[21.12px] text-[#56697A]"
            >
              Keep me updated with relevant Zoiko Digital insights and updates.
              (Optional — not required for a response to your inquiry.)
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex h-[45.5px] w-full cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-colors hover:bg-[#0B6F64]"
          >
            Send project inquiry
          </button>

          {errorMessage && (
            <p
              role="alert"
              className="mt-[16px] rounded-[8px] border border-[#F5C2C7] bg-[#FFF5F5] px-[14px] py-[10px] font-[family-name:var(--font-inter)] text-[14px] text-[#B4232A]"
            >
              {errorMessage}
            </p>
          )}

          {submitted && (
            <p
              role="status"
              className="mt-[16px] rounded-[8px] border border-[#BFE3DC] bg-[#E5F1F1] px-[14px] py-[10px] font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#0C5F57]"
            >
              Thank you, {fullName}. Your project inquiry for {industry} has
              been recorded. Our team will follow up at {businessEmail}.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
