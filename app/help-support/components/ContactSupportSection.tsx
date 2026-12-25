"use client";

import React, { useState } from "react";
import Link from "next/link";
import { IMPACT_LEVELS, SERVICE_AREAS, SUPPORT_TOPIC_CARDS } from "./data";

interface ContactSupportSectionProps {
  supportTopic: string;
  onSupportTopicChange: (value: string) => void;
  referenceInputRef: React.RefObject<HTMLInputElement | null>;
}

export default function ContactSupportSection({
  supportTopic,
  onSupportTopicChange,
  referenceInputRef,
}: ContactSupportSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [impact, setImpact] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [existingReference, setExistingReference] = useState("");
  const [status, setStatus] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setStatus({ type: "error", message: "Please enter your name." });
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }
    if (!serviceArea) {
      setStatus({
        type: "error",
        message: "Please select a service area.",
      });
      return;
    }
    if (!supportTopic) {
      setStatus({
        type: "error",
        message: "Please select a support topic.",
      });
      return;
    }
    if (!impact) {
      setStatus({
        type: "error",
        message: "Please select the impact level.",
      });
      return;
    }
    if (!subject.trim()) {
      setStatus({ type: "error", message: "Please enter a subject." });
      return;
    }
    if (!description.trim()) {
      setStatus({
        type: "error",
        message: "Please provide a brief issue description.",
      });
      return;
    }

    setStatus({
      type: "success",
      message: `Thank you, ${name.trim()}. Your support request (${supportTopic} — ${serviceArea}) has been recorded for review. Follow-up will be sent to ${trimmedEmail}.`,
    });
  };

  return (
    <section id="contact-support" className="w-full bg-white py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,462fr)_minmax(0,646fr)] lg:gap-[44px]">
          {/* Left Column */}
          <div className="flex flex-col">
            <p className="pt-[12px] font-[family-name:var(--font-jakarta)] text-[16px] font-bold uppercase leading-[24px] tracking-[0.09em] text-[#56697A]">
              Contact support
            </p>
            <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] text-[#19233A] sm:text-[33.6px] sm:leading-[40.32px]">
              Contact support
            </h2>
            <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16px] font-normal leading-[24px] text-[#56697A]">
              Tell us about the issue so we can route your request. Support
              will review the issue and determine the appropriate next steps.
            </p>

            {/* Keep your information safe */}
            <div className="mt-[22px] rounded-[12px] border border-[#F3C7C9] bg-[#FDECEC] px-[20px] py-[18px]">
              <div className="flex items-center gap-[8px]">
                <img
                  src="/images/help-support/icon-security-alert.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="h-[18px] w-[18px] shrink-0"
                />
                <h3 className="font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[18.24px] text-[#8F2B30]">
                  Keep your information safe
                </h3>
              </div>
              <p className="pt-[8px] font-[family-name:var(--font-inter)] text-[13.76px] leading-[22.02px] text-[#7A3B3E]">
                Do not include passwords, authentication codes, API keys, full
                payment details, personal records or confidential logs. We may
                ask for further information through an approved secure channel.
              </p>
            </div>

            {/* Already contacted support */}
            <div className="mt-[18px] rounded-[12px] border border-[#E1E8E8] bg-[#F3F8F7] px-[20px] py-[18px]">
              <h3 className="font-[family-name:var(--font-jakarta)] text-[15.68px] font-bold leading-[18.82px] text-[#19233A]">
                Already contacted support?
              </h3>
              <p className="pt-[6px] font-[family-name:var(--font-inter)] text-[14.08px] leading-[22.53px] text-[#56697A]">
                Use the approved follow-up channel and include your request
                reference. Please don’t open a duplicate request. Secure request
                tracking is available only where supported.
              </p>
            </div>

            {/* Sidebar Image */}
            <div className="pt-[18px] pb-[16px]">
              <figure
                className="overflow-hidden rounded-[12px] border border-[#E1E8E8]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                }}
              >
                <img
                  src="/images/help-support/contact-support-routing.jpg"
                  alt="Support team routing a service request"
                  className="h-[400px] w-full object-cover sm:h-[500px] lg:h-[570px]"
                />
              </figure>
            </div>
          </div>

          {/* Right Column: Support Request Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[16px] border border-[#E1E8E8] bg-white p-6 shadow-[0_2px_6px_rgba(17,42,40,0.06),0_6px_20px_rgba(17,42,40,0.08)] sm:p-[30px]"
          >
            <h3 className="font-[family-name:var(--font-jakarta)] text-[19.2px] font-bold leading-[23.04px] text-[#19233A]">
              Send a support request
            </h3>
            <p className="pt-[6px] font-[family-name:var(--font-inter)] text-[14.4px] leading-[21.6px] text-[#56697A]">
              Required fields are marked. This reaches the support team — it is
              not a sales form.
            </p>

            {/* Name + Email */}
            <div className="grid grid-cols-1 gap-[16px] pt-[20px] sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sup-name"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Name{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <input
                  id="sup-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setStatus(null);
                  }}
                  className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sup-email"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Email{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <input
                  id="sup-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStatus(null);
                  }}
                  className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                />
              </div>
            </div>

            {/* Organization */}
            <div className="pt-[18px]">
              <label
                htmlFor="sup-organization"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Organization{" "}
                <span className="text-[13.12px] font-normal text-[#56697A]">
                  (optional)
                </span>
              </label>
              <input
                id="sup-organization"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            {/* Service area + Support topic */}
            <div className="grid grid-cols-1 gap-[16px] pt-[18px] sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sup-service-area"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Service area{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <div className="relative">
                  <select
                    id="sup-service-area"
                    value={serviceArea}
                    onChange={(e) => {
                      setServiceArea(e.target.value);
                      setStatus(null);
                    }}
                    className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                  >
                    <option value="">Select a service area</option>
                    {SERVICE_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                  <img
                    src="/images/help-support/icon-chevron-down.svg"
                    alt=""
                    width={10}
                    height={6}
                    className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sup-topic"
                  className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
                >
                  Support topic{" "}
                  <span className="font-bold text-[#B4232A]">(Required)</span>
                </label>
                <div className="relative">
                  <select
                    id="sup-topic"
                    value={supportTopic}
                    onChange={(e) => {
                      onSupportTopicChange(e.target.value);
                      setStatus(null);
                    }}
                    className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                  >
                    <option value="">Select a topic</option>
                    {SUPPORT_TOPIC_CARDS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                  <img
                    src="/images/help-support/icon-chevron-down.svg"
                    alt=""
                    width={10}
                    height={6}
                    className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                  />
                </div>
              </div>
            </div>

            {/* Impact */}
            <div className="pt-[18px]">
              <label
                htmlFor="sup-impact"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Impact{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <div className="relative">
                <select
                  id="sup-impact"
                  value={impact}
                  onChange={(e) => {
                    setImpact(e.target.value);
                    setStatus(null);
                  }}
                  className="h-[47.5px] w-full cursor-pointer appearance-none rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white pl-[18px] pr-[36px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
                >
                  <option value="">Select the impact</option>
                  {IMPACT_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <img
                  src="/images/help-support/icon-chevron-down.svg"
                  alt=""
                  width={10}
                  height={6}
                  className="pointer-events-none absolute right-[16px] top-1/2 h-[6px] w-[10px] -translate-y-1/2"
                />
              </div>
              <p className="pt-[6px] font-[family-name:var(--font-inter)] text-[12.48px] leading-[18.72px] text-[#56697A]">
                Impact is self-reported and helps triage. It does not set a
                contractual severity or response time.
              </p>
            </div>

            {/* Subject */}
            <div className="pt-[18px]">
              <label
                htmlFor="sup-subject"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Subject{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <input
                id="sup-subject"
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setStatus(null);
                }}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            {/* Description */}
            <div className="pt-[18px]">
              <label
                htmlFor="sup-description"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Description{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <textarea
                id="sup-description"
                value={description}
                maxLength={2000}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setStatus(null);
                }}
                placeholder="Describe the expected behavior, the symptom, roughly when it started and any safe steps you have already tried."
                className="h-[120px] w-full resize-y rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[15.36px] text-[#19233A] placeholder:text-[#757575] focus:border-[#0E8C7F] focus:outline-none"
              />
              <p className="pt-[6px] text-right font-[family-name:var(--font-inter)] text-[12.8px] leading-[19.2px] text-[#56697A]">
                {description.length.toLocaleString()} / 2,000 characters
              </p>
            </div>

            {/* Existing request reference */}
            <div className="pt-[18px]">
              <label
                htmlFor="sup-reference"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Existing request reference{" "}
                <span className="text-[13.12px] font-normal text-[#56697A]">
                  (optional)
                </span>
              </label>
              <input
                ref={referenceInputRef}
                id="sup-reference"
                type="text"
                value={existingReference}
                onChange={(e) => setExistingReference(e.target.value)}
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            {/* Privacy note */}
            <div className="py-[18px]">
              <p className="rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[20.34px] text-[#56697A]">
                We use these details to respond to your support request. See our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
                >
                  Privacy Policy
                </Link>
                . There is no file upload and no marketing sign-up on this form.
              </p>
            </div>

            <button
              type="submit"
              style={{
                background:
                  "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
              }}
              className="inline-flex h-[45.5px] w-full cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold text-white transition-opacity hover:opacity-95"
            >
              Submit support request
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
    </section>
  );
}
