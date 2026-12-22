"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  DEMO_INDUSTRIES,
  DiscussionType,
  HERO_CHECKLIST,
  ORGANIZATION_SIZES,
  SERVICE_INTERESTS,
} from "./data";

interface HeroAndFormSectionProps {
  discussionType: DiscussionType;
  onDiscussionTypeChange: (type: DiscussionType) => void;
  selectedIndustry: string;
  onIndustryChange: (industry: string) => void;
  onScrollToForm: () => void;
  onScrollToExpect: () => void;
}

export default function HeroAndFormSection({
  discussionType,
  onDiscussionTypeChange,
  selectedIndustry,
  onIndustryChange,
  onScrollToForm,
  onScrollToExpect,
}: HeroAndFormSectionProps) {
  const [fullName, setFullName] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [company, setCompany] = useState("");
  const [orgSize, setOrgSize] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [projectContext, setProjectContext] = useState("");
  const [keepUpdated, setKeepUpdated] = useState(false);
  const [status, setStatus] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const handleToggleInterest = (interest: string) => {
    setStatus(null);
    setInterests((prev) => {
      if (prev.includes(interest)) {
        return prev.filter((item) => item !== interest);
      }

      if (interest === "Other / Not sure") {
        return ["Other / Not sure"];
      }

      const withoutOther = prev.filter((item) => item !== "Other / Not sure");
      if (withoutOther.length >= 3) {
        return withoutOther;
      }
      return [...withoutOther, interest];
    });
  };

  const handleSelectConsultation = () => {
    onDiscussionTypeChange("Specialist consultation");
    onScrollToForm();
  };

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
    if (!orgSize) {
      setStatus({
        type: "error",
        message: "Please select your organization size.",
      });
      return;
    }
    if (!selectedIndustry) {
      setStatus({ type: "error", message: "Please select your industry." });
      return;
    }
    if (interests.length === 0) {
      setStatus({
        type: "error",
        message: "Please choose at least one service interest (up to 3).",
      });
      return;
    }

    setStatus({
      type: "success",
      message: `Thank you, ${fullName.trim()}. Your ${discussionType.toLowerCase()} request has been recorded for review. This submission does not confirm an appointment; our team will follow up at ${trimmedEmail} if a walkthrough or discussion is appropriate.`,
    });
  };

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(118deg, #15294D 0%, #0E4A63 44%, #0E8C7F 82%, #14C6A4 100%)",
      }}
    >
      {/* Radial ambient highlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 90% -10%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 py-12 lg:py-[64px]">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-[48px]">
          {/* Left Column: Hero copy & artwork */}
          <div className="flex flex-col lg:pt-[54px]">
            <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#9FF0DF]">
              Request a demo
            </p>

            <h1 className="pt-[14px] pb-[16px] font-[family-name:var(--font-jakarta)] text-[36px] font-extrabold leading-[1.12] tracking-[-0.0087em] text-white sm:text-[44px] lg:text-[54px] lg:leading-[60px]">
              Request a personalized Zoiko Digital demo
            </h1>

            <p className="max-w-[523px] pb-[26px] font-[family-name:var(--font-inter)] text-[17.28px] font-normal leading-[25.92px] text-[#DFF2EF]">
              Tell us what you want to achieve. Explore relevant digital
              services, discuss your current challenges and identify a potential
              next step with our team.
            </p>

            <ul className="flex flex-col gap-[14px] pb-[28px]">
              {HERO_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-[12px]">
                  <span className="mt-[1px] flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-white/14">
                    <img
                      src="/images/request-a-demo/icon-hero-check.svg"
                      alt=""
                      width={15}
                      height={15}
                      className="h-[15px] w-[15px]"
                    />
                  </span>
                  <span className="font-[family-name:var(--font-inter)] text-[16px] font-normal leading-[24px] text-[#EAFAF6]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-[14px] pb-[18px]">
              <button
                type="button"
                onClick={() => {
                  onDiscussionTypeChange("Product demo");
                  onScrollToForm();
                }}
                className="inline-flex cursor-pointer items-center justify-center rounded-[8px] bg-[#69EFCF] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-[#1E1E1E] transition-colors hover:bg-[#82F5DA]"
              >
                Request a demo
              </button>

              <button
                type="button"
                onClick={onScrollToExpect}
                className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-white/55 px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-white/10"
              >
                See what to expect
              </button>
            </div>

            <p className="font-[family-name:var(--font-inter)] text-[15.2px] leading-[22.8px] text-[#DFF2EF]">
              Prefer a technical discussion?{" "}
              <button
                type="button"
                onClick={handleSelectConsultation}
                className="cursor-pointer font-bold text-white underline hover:text-[#9FF0DF]"
              >
                Request a specialist consultation.
              </button>
            </p>

            <div className="flex items-start gap-[9px] pt-[20px]">
              <img
                src="/images/request-a-demo/icon-hero-info.svg"
                alt=""
                width={17}
                height={17}
                className="mt-[2px] h-[17px] w-[17px] shrink-0"
              />
              <p className="max-w-[364px] font-[family-name:var(--font-inter)] text-[13.44px] leading-[20.16px] text-[#BFE8E0]">
                Your request helps us understand your needs; it does not confirm
                a meeting or project commitment.
              </p>
            </div>

            <div className="pt-[36px] lg:pt-[48px]">
              <div className="overflow-hidden rounded-[28px] shadow-[0_18px_50px_rgba(15,35,55,0.18)]">
                <img
                  src="/images/request-a-demo/hero-personalized-demo.jpg"
                  alt="Personalized demo walkthrough"
                  className="h-[380px] w-full object-cover sm:h-[520px] lg:h-[669px]"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Form Card */}
          <div id="demo-form" className="w-full">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[24px] border border-[#E1E8E8] bg-white p-6 shadow-[0_18px_50px_rgba(15,35,55,0.14)] sm:p-[30px]"
            >
              <h2 className="font-[family-name:var(--font-jakarta)] text-[20.8px] font-bold leading-[24.96px] text-[#19233A]">
                Tell us about your requirements
              </h2>
              <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[14.72px] leading-[22.08px] text-[#56697A]">
                Fields marked{" "}
                <span className="font-semibold text-[#0C5F57]">Required</span>{" "}
                are needed to process your request. You can change any
                prefilled selection.
              </p>

              {/* Discussion Type */}
              <fieldset className="pt-[22px]">
                <legend className="font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]">
                  What would you like to discuss?{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </legend>
                <p className="pt-[2px] pb-[10px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[19.68px] text-[#56697A]">
                  Both options send a request for review — neither books a
                  meeting.
                </p>

                <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
                  {(
                    [
                      {
                        type: "Product demo" as const,
                        desc: "A walkthrough of relevant services and approaches.",
                      },
                      {
                        type: "Specialist consultation" as const,
                        desc: "A technical discussion of architecture and integration.",
                      },
                    ] as const
                  ).map((opt) => {
                    const active = discussionType === opt.type;
                    return (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => onDiscussionTypeChange(opt.type)}
                        aria-pressed={active}
                        className={`flex cursor-pointer flex-col items-start rounded-[12px] border-[1.5px] px-[16px] py-[14px] text-left transition-colors ${
                          active
                            ? "border-[#0E8C7F] bg-[#E5F1F1]"
                            : "border-[#CDD9D8] bg-white hover:border-[#0E8C7F]/60"
                        }`}
                      >
                        <span className="font-[family-name:var(--font-jakarta)] text-[15.36px] font-bold leading-[23.04px] text-[#19233A]">
                          {opt.type}
                        </span>
                        <span className="pt-[3px] font-[family-name:var(--font-inter)] text-[12.8px] leading-[19.2px] text-[#56697A]">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Full name */}
              <div className="pt-[20px]">
                <label
                  htmlFor="demo-full-name"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Full name{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <input
                  id="demo-full-name"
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
                    htmlFor="demo-business-email"
                    className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                  >
                    Business email{" "}
                    <span className="font-bold text-[#B4232A]">(Required)</span>
                  </label>
                  <input
                    id="demo-business-email"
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
                    htmlFor="demo-company"
                    className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                  >
                    Company{" "}
                    <span className="font-bold text-[#B4232A]">(Required)</span>
                  </label>
                  <input
                    id="demo-company"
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

              {/* Organization size + Industry */}
              <div className="grid grid-cols-1 gap-[16px] pt-[18px] sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="demo-org-size"
                    className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                  >
                    Organization size{" "}
                    <span className="font-bold text-[#B4232A]">(Required)</span>
                  </label>
                  <div className="relative">
                    <select
                      id="demo-org-size"
                      value={orgSize}
                      onChange={(e) => {
                        setOrgSize(e.target.value);
                        setStatus(null);
                      }}
                      className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                    >
                      <option value="">Select a size</option>
                      {ORGANIZATION_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/request-a-demo/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-industry"
                    className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                  >
                    Industry{" "}
                    <span className="font-bold text-[#B4232A]">(Required)</span>
                  </label>
                  <div className="relative">
                    <select
                      id="demo-industry"
                      value={selectedIndustry}
                      onChange={(e) => {
                        onIndustryChange(e.target.value);
                        setStatus(null);
                      }}
                      className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                    >
                      <option value="">Select an industry</option>
                      {DEMO_INDUSTRIES.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                    <img
                      src="/images/request-a-demo/icon-chevron-down.svg"
                      alt=""
                      width={10}
                      height={6}
                      className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                    />
                  </div>
                </div>
              </div>

              {/* Service interests */}
              <fieldset className="pt-[18px]">
                <legend className="font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]">
                  Service interests{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </legend>
                <p className="pt-[2px] pb-[10px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[19.68px] text-[#56697A]">
                  Choose up to 3, or select Not sure.
                </p>

                <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2">
                  {SERVICE_INTERESTS.map((interest) => {
                    const checked = interests.includes(interest);
                    const isDisabled =
                      !checked &&
                      interest !== "Other / Not sure" &&
                      interests.filter((x) => x !== "Other / Not sure")
                        .length >= 3;

                    return (
                      <label
                        key={interest}
                        className={`flex items-start gap-[10px] rounded-[8px] border-[1.5px] px-[12px] py-[11px] transition-colors ${
                          checked
                            ? "border-[#0E8C7F] bg-[#F3F8F7]"
                            : "border-[#E1E8E8] bg-white"
                        } ${
                          isDisabled
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer hover:border-[#CDD9D8]"
                        }`}
                      >
                        <span className="pt-[1px]">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={isDisabled}
                            onChange={() => handleToggleInterest(interest)}
                            className="h-[19px] w-[19px] cursor-pointer rounded-[2px] border border-[#767676] accent-[#0E8C7F]"
                          />
                        </span>
                        <span className="font-[family-name:var(--font-inter)] text-[14.4px] font-medium leading-[21.6px] text-[#19233A]">
                          {interest}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[19.68px] text-[#56697A]">
                  You can select up to 3 interests.
                </p>
              </fieldset>

              {/* Project context */}
              <div className="pt-[20px]">
                <label
                  htmlFor="demo-project-context"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Project context{" "}
                  <span className="text-[13.12px] font-normal text-[#56697A]">
                    (optional)
                  </span>
                </label>
                <textarea
                  id="demo-project-context"
                  value={projectContext}
                  maxLength={2000}
                  onChange={(e) => setProjectContext(e.target.value)}
                  placeholder="Share your goals or current challenges."
                  className="h-[104px] w-full resize-y rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] placeholder:text-[#757575] focus:border-[#0E8C7F] focus:outline-none"
                />
                <p className="pt-[6px] text-right font-[family-name:var(--font-inter)] text-[12.8px] leading-[19.2px] text-[#56697A]">
                  {projectContext.length.toLocaleString()} / 2,000 characters
                </p>
              </div>

              {/* Privacy disclaimer */}
              <div className="pt-[18px]">
                <p className="rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[20.34px] text-[#56697A]">
                  We use the information you provide to respond to your request.
                  See our{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
                  >
                    Privacy Policy
                  </Link>{" "}
                  for details. Do not include passwords, health records, payment
                  data or confidential information.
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
                  Keep me updated with relevant Zoiko Digital insights.
                  (Optional — independent of your request and not required to
                  receive a response.)
                </span>
              </label>

              {/* Submit button */}
              <button
                type="submit"
                className="inline-flex h-[45.5px] w-full cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-colors hover:bg-[#0B6F64]"
              >
                Request a demo
              </button>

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
      </div>
    </section>
  );
}
