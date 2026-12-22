import { INDUSTRY_DIRECTORY } from "./data";

export default function IndustryDirectorySection() {
  return (
    <section
      id="industry-directory"
      className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-[80px]"
    >
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[14px]">
        <div className="mx-auto max-w-[626px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold uppercase leading-[25.2px] tracking-[0.09em] text-[#56697A]">
            Industry directory
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[36.8px]">
            Find solutions for your industry
          </h2>
          <p className="mt-[14px] font-[family-name:var(--font-inter)] text-[16.8px] font-normal leading-[25.2px] text-[#56697A]">
            Choose your sector to explore typical challenges, possible solution
            approaches and the next step.
          </p>
        </div>

        <div className="mt-[48px] grid grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-3">
          {INDUSTRY_DIRECTORY.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="group flex flex-col gap-[12px] rounded-[12px] border border-[#E1E8E8] bg-white px-[24px] py-[26px] shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)] transition-all hover:-translate-y-0.5 hover:border-[#0E8C7F]"
            >
              <div
                className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[11px]"
                style={{
                  background:
                    "linear-gradient(135deg, #0E8C7F 0%, #14C6A4 100%)",
                }}
              >
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-[24px] w-[24px] object-contain"
                />
              </div>

              <h3 className="font-[family-name:var(--font-jakarta)] text-[17.28px] font-bold leading-[20.74px] text-[#19233A]">
                {item.title}
              </h3>

              <p className="flex-1 font-[family-name:var(--font-inter)] text-[14.88px] font-normal leading-[22.32px] text-[#56697A]">
                {item.description}
              </p>

              <div className="flex items-center gap-[6px] pt-[2px] font-[family-name:var(--font-inter)] text-[14.4px] font-semibold leading-[21.6px] text-[#0B6F64]">
                <span>Explore sector</span>
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
