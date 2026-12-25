"use client";

import React from "react";
import { SUPPORT_TOPIC_CARDS, SupportTopicName } from "./data";

interface SupportTopicsSectionProps {
  selectedTopic: string;
  onSelectTopic: (topic: SupportTopicName) => void;
}

export default function SupportTopicsSection({
  selectedTopic,
  onSelectTopic,
}: SupportTopicsSectionProps) {
  return (
    <section className="w-full bg-white py-14 lg:py-[80px]">
      <div className="mx-auto max-w-[1200px] px-6 pt-[12px]">
        <div className="mx-auto flex max-w-[646px] flex-col items-center text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Support topics
          </p>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px] sm:leading-[42.24px]">
            Browse support topics
          </h2>
          <p className="pt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            Choose a topic to find relevant guidance. Availability depends on
            your service and approved articles.
          </p>
        </div>

        <div className="mt-[42px] grid grid-cols-1 gap-[22px] md:grid-cols-2 lg:grid-cols-3">
          {SUPPORT_TOPIC_CARDS.map((card) => {
            const isActive = selectedTopic === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectTopic(card.id)}
                className={`group flex h-full cursor-pointer flex-col items-start gap-[12px] rounded-[12px] border bg-white p-[24px] text-left shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] transition-all hover:border-[#0E8C7F] hover:shadow-md ${
                  isActive
                    ? "border-[#0E8C7F] ring-2 ring-[#0E8C7F]/20"
                    : "border-[#E1E8E8]"
                }`}
              >
                <div
                  className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px]"
                  style={{
                    background:
                      "linear-gradient(135deg, #0E8C7F 0%, #14C6A4 100%)",
                  }}
                >
                  <img
                    src={card.icon}
                    alt=""
                    width={23}
                    height={23}
                    className="h-[23px] w-[23px]"
                  />
                </div>

                <h3 className="font-[family-name:var(--font-jakarta)] text-[17.28px] font-bold leading-[20.74px] text-[#19233A]">
                  {card.title}
                </h3>

                <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.4px] font-normal leading-[21.6px] text-[#56697A]">
                  {card.description}
                </p>

                <span className="inline-flex items-center gap-[6px] font-[family-name:var(--font-inter)] text-[14.08px] font-semibold leading-[21.12px] text-[#0B6F64] group-hover:underline">
                  <span>Browse topic</span>
                  <span aria-hidden="true">→</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
