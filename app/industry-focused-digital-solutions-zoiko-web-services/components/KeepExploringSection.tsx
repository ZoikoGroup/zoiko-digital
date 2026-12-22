import Link from "next/link";
import { EXPLORE_RESOURCES } from "./data";

export default function KeepExploringSection() {
  return (
    <section className="w-full bg-[#F3F8F7] py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[14px]">
        <div className="mx-auto max-w-[626px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold uppercase leading-[25.2px] tracking-[0.09em] text-[#56697A]">
            Keep exploring
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[36.8px]">
            Continue exploring
          </h2>
          <p className="mt-[14px] font-[family-name:var(--font-inter)] text-[16.8px] font-normal leading-[25.2px] text-[#56697A]">
            Resources, services and support pathways to help you take the next
            step.
          </p>
        </div>

        <div className="mt-[48px] grid grid-cols-1 gap-[24px] md:grid-cols-3">
          {EXPLORE_RESOURCES.map((card) => (
            <article
              key={card.title}
              className="flex flex-col gap-[10px] rounded-[12px] border border-[#E1E8E8] bg-white p-[24px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]"
            >
              <p className="font-[family-name:var(--font-inter)] text-[11.52px] font-bold uppercase leading-[17.28px] tracking-[0.07em] text-[#0E8C7F]">
                {card.eyebrow}
              </p>

              <h3 className="font-[family-name:var(--font-jakarta)] text-[17.6px] font-bold leading-[21.12px] text-[#19233A]">
                {card.title}
              </h3>

              <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.72px] font-normal leading-[22.08px] text-[#56697A]">
                {card.description}
              </p>

              <Link
                href={card.href}
                className="group mt-[4px] inline-flex items-center gap-[6px] font-[family-name:var(--font-inter)] text-[16px] font-semibold leading-[24px] text-[#0B6F64]"
              >
                <span>{card.linkLabel}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-[40px] grid grid-cols-1 gap-[24px] md:grid-cols-2">
          <div className="flex flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Ready to discuss a project?
            </h3>
            <p className="mt-[8px] flex-1 pb-[18px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
              Share your industry context and objectives, and the team can
              assess fit before you commit to anything.
            </p>
            <div className="flex flex-wrap items-center gap-[12px]">
              <Link
                href="/request-a-demo"
                className="inline-flex h-[43.12px] items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-white transition-colors hover:bg-[#0B6F64]"
              >
                Request a demo
              </Link>
              <a
                href="#project-inquiry"
                className="inline-flex h-[43.12px] items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
              >
                Send a project inquiry
              </a>
            </div>
          </div>

          <div className="flex flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Already working with Zoiko Digital?
            </h3>
            <p className="mt-[8px] flex-1 pb-[18px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
              Existing customers can reach the right assistance pathway without
              submitting a sales lead.
            </p>
            <div>
              <Link
                href="/help-support"
                className="inline-flex h-[43.12px] items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
              >
                Visit Help &amp; Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
