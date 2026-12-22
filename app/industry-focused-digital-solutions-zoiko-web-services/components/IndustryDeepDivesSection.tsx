import Link from "next/link";
import { INDUSTRY_SECTORS } from "./data";

interface IndustryDeepDivesSectionProps {
  onDiscussSector: (industryValue: string) => void;
}

export default function IndustryDeepDivesSection({
  onDiscussSector,
}: IndustryDeepDivesSectionProps) {
  return (
    <div className="w-full">
      {INDUSTRY_SECTORS.map((sector, index) => {
        const isTinted = index % 2 === 1;

        return (
          <section
            key={sector.id}
            id={sector.id}
            className={`w-full scroll-mt-[90px] border-b border-[#E1E8E8] py-[58px] ${
              isTinted ? "bg-[#E5F1F1]" : "bg-white"
            }`}
          >
            <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-[40px] px-[24px] lg:grid-cols-[1fr_460px] lg:gap-[48px]">
              {/* Left Narrative Column */}
              <div>
                <span
                  className={`inline-flex h-[29.28px] items-center rounded-full border border-[#CDD9D8] px-[12px] font-[family-name:var(--font-jakarta)] text-[11.52px] font-bold uppercase leading-[17.28px] tracking-[0.08em] text-[#0E8C7F] ${
                    isTinted ? "bg-white/70" : "bg-white"
                  }`}
                >
                  {sector.badge}
                </span>

                <h2 className="mt-[14px] max-w-[540px] font-[family-name:var(--font-jakarta)] text-[28px] font-bold leading-[1.2] text-[#19233A] sm:text-[31.2px]">
                  {sector.heading}
                </h2>

                <p className="mt-[12px] max-w-[636px] font-[family-name:var(--font-inter)] text-[16.8px] font-normal leading-[25.2px] text-[#56697A]">
                  {sector.intro}
                </p>

                {/* Challenge Callout */}
                <div
                  className={`mt-[24px] rounded-r-[8px] border-l-4 border-[#10A99A] px-[18px] py-[16px] ${
                    isTinted ? "bg-white/65" : "bg-[#F3F8F7]"
                  }`}
                >
                  <p className="font-[family-name:var(--font-inter)] text-[13.12px] font-bold uppercase leading-[19.68px] tracking-[0.05em] text-[#19233A]">
                    The challenge
                  </p>
                  <p className="mt-[3px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
                    {sector.challenge}
                  </p>
                </div>

                {/* Use Cases */}
                <div className="mt-[26px]">
                  <h3 className="font-[family-name:var(--font-jakarta)] text-[13.12px] font-bold uppercase leading-[15.74px] tracking-[0.06em] text-[#19233A]">
                    Use cases
                  </h3>
                  <ul className="mt-[12px] flex flex-col gap-[10px]">
                    {sector.useCases.map((useCase) => (
                      <li
                        key={useCase}
                        className="relative pl-[28px] font-[family-name:var(--font-inter)] text-[15.36px] font-normal leading-[23.04px] text-[#19233A]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-[3px] flex h-[18px] w-[18px] items-center justify-center rounded-full border border-[#10A99A] bg-[#E5F1F1]"
                        >
                          <span className="h-[6px] w-[6px] rounded-full bg-[#0E8C7F]" />
                        </span>
                        {useCase}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-[20px]">
                  <a
                    href="#industry-directory"
                    className="inline-flex items-center gap-[6px] font-[family-name:var(--font-inter)] text-[13.6px] font-normal leading-[20.4px] text-[#56697A] transition-colors hover:text-[#0B6F64]"
                  >
                    ↑ Back to industry directory
                  </a>
                </div>
              </div>

              {/* Right Sticky Card */}
              <aside className="rounded-[12px] border border-[#E1E8E8] bg-white p-[24px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] lg:sticky lg:top-[104px]">
                <div
                  className="h-[256.25px] w-full overflow-hidden rounded-[8px] border border-[#E1E8E8]"
                  style={{
                    background:
                      "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
                  }}
                >
                  <img
                    src={sector.image}
                    alt={sector.imageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="mt-[18px]">
                  <p className="font-[family-name:var(--font-inter)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.06em] text-[#56697A]">
                    Service fit
                  </p>
                  <div className="mt-[10px] flex flex-wrap gap-[8px]">
                    {sector.serviceFit.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex h-[31.67px] items-center rounded-full border border-[#BFE3DC] bg-[#E5F1F1] px-[12px] font-[family-name:var(--font-inter)] text-[13.12px] font-semibold leading-[19.68px] text-[#0C5F57]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-[18px] flex flex-col gap-[10px]">
                  <button
                    type="button"
                    onClick={() => onDiscussSector(sector.inquiryIndustryValue)}
                    className="inline-flex h-[43.12px] w-full cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-opacity hover:opacity-95"
                    style={{
                      background:
                        "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                    }}
                  >
                    {sector.discussLabel}
                  </button>

                  <Link
                    href="/services-solutions"
                    className="inline-flex h-[43.12px] w-full items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
                  >
                    Explore services
                  </Link>
                </div>
              </aside>
            </div>
          </section>
        );
      })}
    </div>
  );
}
