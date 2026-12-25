import Link from "next/link";

interface OtherPathsSectionProps {
  onDiscussExpansion: () => void;
}

export default function OtherPathsSection({
  onDiscussExpansion,
}: OtherPathsSectionProps) {
  return (
    <section className="w-full border-t border-[#E1E8E8] bg-[#F3F8F7] py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[12px]">
        <div className="mx-auto max-w-[646px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Other paths
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px]">
            Already a customer, or still exploring?
          </h2>
        </div>

        <div className="mt-[38px] grid grid-cols-1 gap-[24px] md:grid-cols-2">
          <div className="flex flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Already a Zoiko Digital customer?
            </h3>
            <p className="mt-[8px] flex-1 font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
              Discuss expanding your service, or reach support for a billing or
              technical question. Expansion is separate from billing and
              support.
            </p>
            <div className="mt-[18px] flex flex-wrap items-center gap-[10px]">
              <button
                type="button"
                onClick={onDiscussExpansion}
                className="inline-flex min-h-[43px] cursor-pointer items-center justify-center rounded-[8px] border-2 border-transparent px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-white transition-opacity hover:opacity-95"
                style={{
                  background:
                    "linear-gradient(57deg, #1E1A4D 0%, #00786F 50%, #00D5BE 100%)",
                }}
              >
                Discuss expanding your service
              </button>

              <Link
                href="/help-support"
                className="inline-flex min-h-[43px] items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
              >
                Billing or technical support
              </Link>
            </div>
          </div>

          <div className="flex flex-col rounded-[12px] border border-[#E1E8E8] bg-white p-[28px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[18.4px] font-bold leading-[22.08px] text-[#19233A]">
              Want to explore the services first?
            </h3>
            <p className="mt-[8px] flex-1 font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#56697A]">
              See the full range of services, or book a walkthrough before
              discussing price.
            </p>
            <div className="mt-[18px] flex flex-wrap items-center gap-[10px]">
              <Link
                href="/services-solutions"
                className="inline-flex min-h-[43px] items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
              >
                Services &amp; Solutions
              </Link>

              <Link
                href="/request-a-demo"
                className="inline-flex min-h-[43px] items-center justify-center rounded-[8px] border-2 border-[#CDD9D8] bg-white px-[16px] py-[9px] font-[family-name:var(--font-jakarta)] text-[14.08px] font-bold leading-[21.12px] text-[#0B6F64] transition-colors hover:border-[#0B6F64] hover:bg-[#F3F8F7]"
              >
                Request a demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
