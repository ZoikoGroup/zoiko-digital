import Link from "next/link";

export default function HeroSection() {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(118deg, #15294D 0%, #0E4A63 42%, #0E8C7F 74%, #14C6A4 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 85% -10%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 60%)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-[40px] px-[24px] py-[72px] lg:grid-cols-[577.5px_1fr] lg:gap-[52px]">
        <div>
          <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#9FF0DF]">
            Industry-focused digital solutions
          </p>

          <h1 className="mt-[14px] max-w-[510px] font-[family-name:var(--font-jakarta)] text-[36px] font-extrabold leading-[1.2] tracking-[-0.01em] text-white sm:text-[46px] lg:text-[52px]">
            Digital solutions built around your industry
          </h1>

          <p className="mt-[18px] max-w-[578px] font-[family-name:var(--font-inter)] text-[17.6px] font-normal leading-[26.4px] text-[#DFF2EF]">
            Explore digital services for the way your organization operates,
            from customer-facing platforms and cloud modernization to workflow
            automation and governance. Find a use case aligned with your sector,
            then discuss a tailored approach.
          </p>

          <div className="mt-[30px] flex flex-wrap items-center gap-[14px]">
            <Link
              href="/request-a-demo"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-[#0B6F64]"
            >
              Request a demo
            </Link>

            <a
              href="#industry-directory"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border-2 border-white/55 bg-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:border-white hover:bg-white/10"
            >
              Explore industry solutions
            </a>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-[16px] border border-white/[0.18] bg-white/[0.06] shadow-[0_18px_50px_rgba(15,35,55,0.14)]">
          <img
            src="/images/industry/hero-industry-strategy.jpg"
            alt="Digital strategy team tailoring services to industry needs"
            className="h-[300px] w-full object-cover sm:h-[360px] lg:h-[390px]"
          />
        </div>
      </div>
    </section>
  );
}
