import { DELIVERY_STEPS } from "./data";

export default function HowWeWorkSection() {
  return (
    <section className="w-full bg-[#1E1A4D] py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[14px]">
        <div className="mx-auto max-w-[626px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold uppercase leading-[25.2px] tracking-[0.09em] text-[#AEB8D6]">
            How we work
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-white sm:text-[36.8px]">
            A delivery approach built around your requirements
          </h2>
          <p className="mt-[14px] font-[family-name:var(--font-inter)] text-[16.8px] font-normal leading-[25.2px] text-[#AEB8D6]">
            Scope and availability are agreed in a proposal before any
            engagement begins.
          </p>
        </div>

        <ol className="mt-[48px] grid list-none grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-5">
          {DELIVERY_STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col rounded-[12px] border border-white/[0.12] bg-white/5 px-[20px] py-[22px]"
            >
              <div
                className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] font-[family-name:var(--font-inter)] text-[16px] font-medium leading-[24px] text-[#E7EDF3]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E8C7F 0%, #14C6A4 100%)",
                }}
              >
                {step.number}
              </div>

              <h3 className="mt-[14px] font-[family-name:var(--font-jakarta)] text-[16px] font-bold leading-[19.2px] text-white">
                {step.title}
              </h3>

              <p className="mt-[6px] font-[family-name:var(--font-inter)] text-[14.08px] font-normal leading-[21.12px] text-[#AEB8D6]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-[34px] flex items-start gap-[16px] rounded-[12px] border border-white/[0.12] bg-white/5 px-[24px] py-[22px]">
          <img
            src="/images/industry/icon-info-callout.svg"
            alt=""
            aria-hidden="true"
            className="mt-[2px] h-[26px] w-[26px] shrink-0"
          />
          <p className="max-w-[768px] font-[family-name:var(--font-inter)] text-[15.2px] font-normal leading-[22.8px] text-[#AEB8D6]">
            Discuss your security, accessibility, privacy and integration
            requirements during discovery. We make no unsupported certification,
            uptime or legal-compliance guarantees — any claims or scope are
            confirmed against current evidence and the agreed delivery terms.
          </p>
        </div>
      </div>
    </section>
  );
}
