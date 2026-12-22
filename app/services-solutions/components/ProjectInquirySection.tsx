"use client";

import React, { useState } from "react";
import Link from "next/link";
import { INQUIRY_BUDGETS, INQUIRY_INDUSTRIES, INQUIRY_SERVICES } from "./data";

interface ProjectInquirySectionProps {
  selectedService: string;
  onServiceChange: (value: string) => void;
}

export default function ProjectInquirySection({
  selectedService,
  onServiceChange,
}: ProjectInquirySectionProps) {
  const [fullName, setFullName] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [budget, setBudget] = useState("Prefer not to say");
  const [details, setDetails] = useState("");
  const [keepUpdated, setKeepUpdated] = useState(false);
  const [status, setStatus] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      setStatus({ type: "error", message: "Please enter your full name." });
      return;
    }
    const trimmedEmail = businessEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({
        type: "error",
        message: "Please enter a valid business email address.",
      });
      return;
    }
    if (!company.trim()) {
      setStatus({ type: "error", message: "Please enter your company name." });
      return;
    }
    if (!industry) {
      setStatus({ type: "error", message: "Please select your industry." });
      return;
    }
    if (!selectedService) {
      setStatus({
        type: "error",
        message: "Please select a service interest.",
      });
      return;
    }

    setStatus({
      type: "success",
      message: `Thank you, ${fullName.trim()}. Your project inquiry for ${selectedService} has been recorded for review. This is not a quote, contract or confirmed appointment; our team will respond to ${trimmedEmail}.`,
    });
  };

  return (
    <section
      id="project-inquiry"
      className="w-full py-14 lg:py-[80px]"
      style={{
        background: "linear-gradient(180deg, #E5F1F1 0%, #FFFFFF 100%)",
      }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,369fr)_minmax(0,737fr)] lg:gap-[46px]">
          {/* Left column */}
          <div className="flex flex-col">
            <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#0E8C7F]">
              Get in touch
            </p>
            <h2 className="pt-[10px] font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
              Let’s discuss your project requirements
            </h2>
            <p className="pt-[13px] font-[family-name:var(--font-inter)] text-[16.48px] leading-[24.72px] text-[#56697A]">
              Share your goals and the service you are interested in. We use
              your details to respond to your project inquiry.
            </p>

            <div className="mt-[26px] rounded-[12px] border border-[#E1E8E8] bg-white px-[24px] py-[22px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
              <h3 className="font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-[#19233A]">
                Prefer a different path?
              </h3>
              <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[14.72px] leading-[25.02px] text-[#56697A]">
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

          {/* Right column: Inquiry form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[16px] border border-[#E1E8E8] bg-white p-6 shadow-[0_2px_6px_rgba(17,42,40,0.06),0_6px_20px_rgba(17,42,40,0.08)] sm:p-[30px]"
          >
            {/* Full name */}
            <div>
              <label
                htmlFor="svc-full-name"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Full name{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <input
                id="svc-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setStatus(null);
                }}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            {/* Business email + Company */}
            <div className="grid grid-cols-1 gap-[16px] pt-[18px] sm:grid-cols-2">
              <div>
                <label
                  htmlFor="svc-business-email"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Business email{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <input
                  id="svc-business-email"
                  type="email"
                  value={businessEmail}
                  onChange={(e) => {
                    setBusinessEmail(e.target.value);
                    setStatus(null);
                  }}
                  className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="svc-company"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Company{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <input
                  id="svc-company"
                  type="text"
                  value={company}
                  onChange={(e) => {
                    setCompany(e.target.value);
                    setStatus(null);
                  }}
                  className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                />
              </div>
            </div>

            {/* Industry + Service interest */}
            <div className="grid grid-cols-1 gap-[16px] pt-[18px] sm:grid-cols-2">
              <div>
                <label
                  htmlFor="svc-industry"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Industry{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <div className="relative">
                  <select
                    id="svc-industry"
                    value={industry}
                    onChange={(e) => {
                      setIndustry(e.target.value);
                      setStatus(null);
                    }}
                    className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                  >
                    <option value="">Select an industry</option>
                    {INQUIRY_INDUSTRIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <img
                    src="/images/services-solutions/icon-chevron-down.svg"
                    alt=""
                    width={10}
                    height={6}
                    className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="svc-service-interest"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Service interest{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <div className="relative">
                  <select
                    id="svc-service-interest"
                    value={selectedService}
                    onChange={(e) => {
                      onServiceChange(e.target.value);
                      setStatus(null);
                    }}
                    className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                  >
                    <option value="">Select a service</option>
                    {INQUIRY_SERVICES.map((svc) => (
                      <option key={svc} value={svc}>
                        {svc}
                      </option>
                    ))}
                  </select>
                  <img
                    src="/images/services-solutions/icon-chevron-down.svg"
                    alt=""
                    width={10}
                    height={6}
                    className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                  />
                </div>
              </div>
            </div>

            {/* Project budget */}
            <div className="pt-[18px]">
              <label
                htmlFor="svc-budget"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Project budget{" "}
                <span className="text-[13.12px] font-normal text-[#56697A]">
                  (optional)
                </span>
              </label>
              <div className="relative">
                <select
                  id="svc-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                >
                  {INQUIRY_BUDGETS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/services-solutions/icon-chevron-down.svg"
                  alt=""
                  width={10}
                  height={6}
                  className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
            </div>

            {/* Project details */}
            <div className="pt-[18px]">
              <label
                htmlFor="svc-details"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Project details{" "}
                <span className="text-[13.12px] font-normal text-[#56697A]">
                  (optional)
                </span>
              </label>
              <textarea
                id="svc-details"
                value={details}
                maxLength={2000}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share your goals, systems or constraints."
                className="h-[110px] w-full resize-y rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] placeholder:text-[#757575] focus:border-[#0E8C7F] focus:outline-none"
              />
              <p className="pt-[6px] text-right font-[family-name:var(--font-inter)] text-[12.8px] leading-[19.2px] text-[#56697A]">
                {details.length.toLocaleString()} / 2,000 characters
              </p>
            </div>

            {/* Privacy note */}
            <div className="pt-[18px]">
              <p className="rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[20.34px] text-[#56697A]">
                See our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
                >
                  Privacy Policy
                </Link>{" "}
                for information about how your details are handled. Do not
                include credentials, health records, payment details or
                confidential information.
              </p>
            </div>

            {/* Marketing opt-in */}
            <label className="flex cursor-pointer items-start gap-[12px] py-[18px]">
              <span className="pt-[2px]">
                <input
                  type="checkbox"
                  checked={keepUpdated}
                  onChange={(e) => setKeepUpdated(e.target.checked)}
                  className="h-[20px] w-[20px] cursor-pointer rounded-[2px] border border-[#767676] accent-[#0E8C7F]"
                />
              </span>
              <span className="font-[family-name:var(--font-inter)] text-[13.76px] font-medium leading-[20.64px] text-[#56697A]">
                Keep me updated with relevant Zoiko Digital insights. (Optional
                — never required for a response.)
              </span>
            </label>

            <button
              type="submit"
              style={{
                background:
                  "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
              }}
              className="inline-flex h-[45.5px] w-full cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
            >
              Send project inquiry
            </button>

            <p className="pt-[10px] text-center font-[family-name:var(--font-inter)] text-[12.8px] leading-[19.2px] text-[#56697A]">
              This is not a quote, contract or confirmed appointment.
            </p>

            {status && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-[14px] rounded-[8px] border px-4 py-3 font-[family-name:var(--font-inter)] text-[13.5px] leading-[20px] ${
                  status.type === "error"
                    ? "border-[#F1B5B8] bg-[#FDF2F2] text-[#B4232A]"
                    : "border-[#A7E2D8] bg-[#F3F8F7] text-[#0B6F64]"
                }`}
              >
                {status.message}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
