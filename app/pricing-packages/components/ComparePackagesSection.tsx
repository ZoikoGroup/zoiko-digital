import { COMPARISON_ROWS, COST_DRIVERS } from "./data";

function CellValue({
  text,
  isExample,
}: {
  text: string;
  isExample?: boolean;
}) {
  return (
    <span className="font-[family-name:var(--font-inter)] text-[13.76px] font-normal leading-[20.64px] text-[#56697A]">
      {text}
      {isExample && (
        <strong className="ml-[5px] text-[10.24px] font-extrabold uppercase tracking-[0.04em] text-[#6B5418]">
          example*
        </strong>
      )}
    </span>
  );
}

export default function ComparePackagesSection() {
  return (
    <section className="w-full border-y border-[#E1E8E8] bg-[#F3F8F7] py-[80px]">
      <div className="mx-auto max-w-[1200px] px-[24px] pt-[12px]">
        <div className="mx-auto max-w-[646px] text-center">
          <p className="font-[family-name:var(--font-jakarta)] text-[16.48px] font-bold uppercase leading-[24.72px] tracking-[0.09em] text-[#56697A]">
            Compare
          </p>
          <h2 className="mt-[6px] font-[family-name:var(--font-jakarta)] text-[32px] font-bold leading-[1.2] tracking-[-0.01em] text-[#19233A] sm:text-[35.2px]">
            Compare packages
          </h2>
          <p className="mt-[12px] font-[family-name:var(--font-inter)] text-[16.48px] font-normal leading-[24.72px] text-[#56697A]">
            A guide to scope differences. Values marked “example” are
            unconfirmed; others are confirmed in your quote.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="mt-[38px] overflow-x-auto rounded-[12px] border border-[#E1E8E8] bg-white shadow-[0_1px_3px_rgba(20,40,38,0.08),0_1px_2px_rgba(20,40,38,0.06)]">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="bg-[#15294D]">
                <th className="w-[24%] px-[16px] py-[14px] font-[family-name:var(--font-jakarta)] text-[12.48px] font-bold uppercase leading-[18.72px] tracking-[0.04em] text-[#BFE8E0]">
                  Capability
                </th>
                <th className="w-[22%] px-[16px] py-[14px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  Starter
                </th>
                <th className="w-[22%] px-[16px] py-[14px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  Growth
                </th>
                <th className="w-[16%] px-[16px] py-[14px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  Mid-market
                </th>
                <th className="w-[16%] px-[16px] py-[14px] font-[family-name:var(--font-jakarta)] text-[13.6px] font-bold leading-[20.4px] text-white">
                  Enterprise
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.capability} className="border-t border-[#E1E8E8]">
                  <th
                    scope="row"
                    className="bg-[#F3F8F7] px-[16px] py-[13px] font-[family-name:var(--font-inter)] text-[13.76px] font-semibold leading-[20.64px] text-[#19233A]"
                  >
                    {row.capability}
                  </th>
                  <td className="px-[16px] py-[13px]">
                    <CellValue
                      text={row.starter}
                      isExample={row.starterExample}
                    />
                  </td>
                  <td className="px-[16px] py-[13px]">
                    <CellValue
                      text={row.growth}
                      isExample={row.growthExample}
                    />
                  </td>
                  <td className="px-[16px] py-[13px]">
                    <CellValue text={row.midMarket} />
                  </td>
                  <td className="px-[16px] py-[13px]">
                    <CellValue text={row.enterprise} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* What drives the cost */}
        <div className="mt-[34px]">
          <h3 className="text-center font-[family-name:var(--font-jakarta)] text-[16.8px] font-bold leading-[20.16px] text-[#19233A]">
            What drives the cost
          </h3>
          <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-4">
            {COST_DRIVERS.map((driver) => (
              <div
                key={driver}
                className="flex items-center gap-[9px] rounded-[8px] border border-[#E1E8E8] bg-white px-[16px] py-[14px]"
              >
                <span
                  aria-hidden="true"
                  className="h-[8px] w-[8px] shrink-0 rounded-full bg-[#0E8C7F]"
                />
                <span className="font-[family-name:var(--font-inter)] text-[13.76px] font-semibold leading-[20.64px] text-[#19233A]">
                  {driver}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
