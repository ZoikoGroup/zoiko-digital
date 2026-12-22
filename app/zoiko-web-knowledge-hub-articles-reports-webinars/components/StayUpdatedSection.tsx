"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UPDATE_TRACKS, UpdateTrackItem } from "./data";

export default function StayUpdatedSection() {
  const [email, setEmail] = useState("");
  const [selectedTracks, setSelectedTracks] = useState<
    Record<UpdateTrackItem["id"], boolean>
  >({
    executive: false,
    developer: false,
    compliance: false,
  });
  const [status, setStatus] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const toggleTrack = (id: UpdateTrackItem["id"]) => {
    setSelectedTracks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    if (status?.type === "error") {
      setStatus(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const hasTrack = Object.values(selectedTracks).some(Boolean);

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (!hasTrack) {
      setStatus({
        type: "error",
        message: "Please select at least one update preference.",
      });
      return;
    }

    const chosenNames = UPDATE_TRACKS.filter((t) => selectedTracks[t.id])
      .map((t) => t.title)
      .join(", ");

    setStatus({
      type: "success",
      message: `Subscription preferences recorded for ${trimmed} (${chosenNames}). You can update preferences or unsubscribe at any time.`,
    });
  };

  return (
    <section id="stay-updated" className="w-full bg-[#1E1A4D] py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        {/* Header */}
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#AEB8D6]">
            Stay updated
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-white sm:text-[35.2px] sm:leading-[42.24px]">
            Get updates relevant to your interests
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#AEB8D6]">
            Choose the updates you would like to receive. You can change your
            preferences or unsubscribe later.
          </p>
        </div>

        {/* Two-column body */}
        <div className="mt-[42px] grid grid-cols-1 items-start gap-[40px] lg:grid-cols-2">
          {/* Left column: 3 update cards */}
          <div className="flex flex-col gap-[14px]">
            {UPDATE_TRACKS.map((track) => {
              const isSelected = selectedTracks[track.id];
              return (
                <div
                  key={track.id}
                  className={`flex flex-col justify-between gap-[16px] rounded-[12px] border px-[20px] py-[18px] transition-colors sm:flex-row sm:items-center ${
                    isSelected
                      ? "border-[#BFF2E8]/60 bg-white/10"
                      : "border-white/12 bg-white/5"
                  }`}
                >
                  <div className="max-w-[364px]">
                    <h3 className="pb-[4px] font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[24px] text-white">
                      {track.title}
                    </h3>
                    <p className="font-[family-name:var(--font-inter)] text-[13.76px] leading-[24px] text-[#AEB8D6]">
                      {track.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTrack(track.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[8px] border-[1.5px] px-[13px] py-[8px] font-[family-name:var(--font-jakarta)] text-[13.12px] font-bold transition-colors ${
                      isSelected
                        ? "border-[#BFF2E8] bg-[#BFF2E8] text-[#1E1A4D]"
                        : "border-white/40 text-[#BFF2E8] hover:border-[#BFF2E8]"
                    }`}
                  >
                    {isSelected ? "Selected ✓" : "Choose updates"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right column: Subscribe form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[16px] bg-white p-[28px] shadow-[0_18px_50px_rgba(15,35,55,0.14)]"
          >
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Subscribe to updates
            </h3>
            <p className="pt-[6px] font-[family-name:var(--font-inter)] text-[14.4px] leading-[21.6px] text-[#56697A]">
              No account needed. We only ask for your email address.
            </p>

            {/* Email Input */}
            <div className="pt-[18px]">
              <label
                htmlFor="kh-subscribe-email"
                className="mb-[7px] block font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]"
              >
                Email address{" "}
                <span className="font-bold text-[#B4232A]">(Required)</span>
              </label>
              <input
                id="kh-subscribe-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status?.type === "error") setStatus(null);
                }}
                placeholder="you@organization.com"
                className="h-[46px] w-full rounded-[8px] border-[1.5px] border-[#CDD9D8] bg-white px-[14px] font-[family-name:var(--font-inter)] text-[15px] text-[#19233A] placeholder:text-[#757575] focus:border-[#0E8C7F] focus:outline-none"
              />
            </div>

            {/* Checkbox Fieldset */}
            <fieldset className="pt-[18px]">
              <legend className="pb-[10px] font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#19233A]">
                Choose your updates{" "}
                <span className="font-bold text-[#B4232A]">
                  (Required — at least one)
                </span>
              </legend>

              <div className="flex flex-col gap-[9px]">
                {UPDATE_TRACKS.map((track) => {
                  const isChecked = selectedTracks[track.id];
                  return (
                    <label
                      key={track.id}
                      className={`flex cursor-pointer items-start gap-[11px] rounded-[8px] border-[1.5px] px-[13px] py-[11px] transition-colors ${
                        isChecked
                          ? "border-[#0E8C7F] bg-[#F3F8F7]"
                          : "border-[#E1E8E8] bg-white hover:border-[#CDD9D8]"
                      }`}
                    >
                      <span className="pt-[2px]">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleTrack(track.id)}
                          className="h-[19px] w-[19px] cursor-pointer rounded-[2px] border border-[#767676] accent-[#0E8C7F]"
                        />
                      </span>
                      <span>
                        <span className="block font-[family-name:var(--font-inter)] text-[14.72px] font-semibold leading-[22.08px] text-[#19233A]">
                          {track.title}
                        </span>
                        <span className="block font-[family-name:var(--font-inter)] text-[13.12px] leading-[20px] text-[#56697A]">
                          {track.checkboxDescription}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Privacy note */}
            <div className="py-[18px]">
              <p className="rounded-[8px] border border-[#E1E8E8] bg-[#F3F8F7] px-[14px] py-[12px] font-[family-name:var(--font-inter)] text-[13.12px] leading-[20.34px] text-[#56697A]">
                We use your email to send the updates you select. See our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[#0B6F64] underline hover:text-[#0E8C7F]"
                >
                  Privacy Policy
                </Link>
                . You can unsubscribe at any time.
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
              Subscribe
            </button>

            {status && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-3 rounded-[8px] border px-3.5 py-2.5 font-[family-name:var(--font-inter)] text-[13.2px] leading-[20px] ${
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
