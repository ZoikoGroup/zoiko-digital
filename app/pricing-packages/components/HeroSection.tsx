export default function HeroSection() {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(118deg, #15294D 0%, #0E4A63 44%, #0E8C7F 80%, #14C6A4 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 90% -10%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 60%)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-[36px] px-[24px] py-[64px] lg:grid-cols-[596px_1fr] lg:gap-[48px]">
        <div>
          <p className="font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.09em] text-[#9FF0DF]">
            Pricing &amp; Packages
          </p>

          <h1 className="mt-[14px] max-w-[512px] font-[family-name:var(--font-jakarta)] text-[36px] font-extrabold leading-[1.2] tracking-[-0.01em] text-white sm:text-[44px] lg:text-[48.8px] lg:leading-[58.56px]">
            Pricing &amp; packages for your business
          </h1>

          <p className="mt-[16px] max-w-[578px] font-[family-name:var(--font-inter)] text-[17.6px] font-normal leading-[26.4px] text-[#DFF2EF]">
            Compare service packages, explore a project estimate, or request a
            quote tailored to your requirements.
          </p>

          <div className="mt-[28px] flex flex-wrap items-center gap-[14px]">
            <a
              href="#packages"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border-2 border-white/55 bg-transparent px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:border-white hover:bg-white/10"
            >
              Explore packages
            </a>

            <a
              href="#request-quote"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border-2 border-transparent bg-[#0E8C7F] px-[22px] py-[11px] font-[family-name:var(--font-jakarta)] text-[15.2px] font-bold leading-[22.8px] text-white transition-colors hover:bg-[#0B6F64]"
            >
              Request a quote
            </a>
          </div>
        </div>

        <div
          className="w-full overflow-hidden rounded-[16px] border border-white/[0.18] shadow-[0_18px_50px_rgba(15,35,55,0.14)]"
          style={{
            background: "linear-gradient(135deg, #0E3A52 0%, #0E8C7F 100%)",
          }}
        >
          <img
            src="/images/pricing-packages/hero-packages-overview.jpg"
            alt="Comparing project scope and service packages"
            className="h-[300px] w-full object-cover sm:h-[360px] lg:h-[379px]"
          />
        </div>
      </div>
    </section>
  );
}
