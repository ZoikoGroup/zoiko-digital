import React from 'react';
import Link from "next/link";


export default function ZoikoSustainabilityPage() {
  return (
    <div className="w-full bg-white text-slate-800 antialiased font-sans dark:bg-gray-900 dark:text-slate-100 transition-colors duration-300">
      
     <header className="relative bg-gradient-to-r from-indigo-950 via-teal-700 to-teal-400 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Technology That Powers People and Protects the Planet
          </h1>
          <p className="mt-6 text-lg font-light leading-relaxed text-white/90 md:text-xl">
            Sustainability is our operating system. Every Zoiko solution aims to advance human
            progress while reducing environmental impact.
          </p>
        </div>
      </header>

      {/* ================= 3. ESG GOVERNANCE & OVERSIGHT ================= */}
      <section className="bg-fuchsia-50/40 dark:bg-gray-900 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1224px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-sky-900 dark:text-white">ESG Governance & Oversight</h2>
            <div className="h-1 w-32 bg-fuchsia-800 mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-4">⚖️</div>
                <h3 className="text-lg font-bold text-sky-900 dark:text-white mb-2">Board Oversight</h3>
                <p className="text-slate-500 dark:text-gray-300 text-sm leading-relaxed">ESG & Risk Committee provides strategic oversight and governance of all sustainability initiatives.</p>
              </div>
              <Link href="/about" className="text-emerald-500 text-sm font-bold mt-6 hover:underline block">View Committee Charter →</Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-4">👥</div>
                <h3 className="text-lg font-bold text-sky-900 dark:text-white mb-2">Executive Ownership</h3>
                <p className="text-slate-500 dark:text-gray-300 text-sm leading-relaxed">Chief Sustainability Officer leads cross-functional RACI including CTO, CHRO, CLO, and CPO.</p>
              </div>
              <Link href="/leadership" className="text-emerald-500 text-sm font-bold mt-6 hover:underline block">See Leadership Structure →</Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-4">📊</div>
                <h3 className="text-lg font-bold text-sky-900 dark:text-white mb-2">Reporting Cadence</h3>
                <p className="text-slate-500 dark:text-gray-300 text-sm leading-relaxed">Annual ESG report with quarterly KPI dashboard updates ensuring transparency and accountability.</p>
              </div>
              <Link href="/resources/documentation" className="text-emerald-500 text-sm font-bold mt-6 hover:underline block">Access Latest Reports →</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-4">📋</div>
                <h3 className="text-lg font-bold text-sky-900 dark:text-white mb-2">Policies & Standards</h3>
                <p className="text-slate-500 dark:text-gray-300 text-sm leading-relaxed">Comprehensive framework including Code of Conduct, Human Rights Policy, and Responsible AI Standard.</p>
              </div>
              <Link href="/privacy-policy" className="text-emerald-500 text-sm font-bold mt-6 hover:underline block">View Governance & Policies →</Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-4">📞</div>
                <h3 className="text-lg font-bold text-sky-900 dark:text-white mb-2">Speak-Up Mechanism</h3>
                <p className="text-slate-500 dark:text-gray-300 text-sm leading-relaxed">Confidential whistleblower hotline and grievance mechanism ensuring ethical business practices.</p>
              </div>
              <Link href="/contact" className="text-emerald-500 text-sm font-bold mt-6 hover:underline block">Report Concerns →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. OUR ESG PILLARS ================= */}
      <section className="bg-sky-50/50 dark:bg-gray-800/20 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1224px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-sky-900 dark:text-white">Our ESG Pillars</h2>
            <div className="h-1 w-20 bg-fuchsia-800 mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-[20px] p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between text-center">
              <div>
                <div className="text-5xl justify-center mb-4 flex">🌍</div>
                <h3 className="text-xl font-bold text-sky-900 dark:text-white mb-2">Environmental Stewardship</h3>
                <p className="text-stone-500 dark:text-gray-300 text-sm leading-relaxed mb-6">Committed to 100% renewable energy, improved PUE performance, water stewardship, and circular hardware lifecycle management.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-gray-700 pt-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-400">100%</div>
                  <div className="text-xs font-bold text-stone-400">Renewable Energy Target</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-400">≤1.25</div>
                  <div className="text-xs font-bold text-stone-400">PUE Target by 2027</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-[20px] p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between text-center">
              <div>
                <div className="text-5xl justify-center mb-4 flex">👥</div>
                <h3 className="text-xl font-bold text-sky-900 dark:text-white mb-2">Social Responsibility</h3>
                <p className="text-stone-500 dark:text-gray-300 text-sm leading-relaxed mb-6">Fostering inclusive hiring practices, pay equity, Zoiko Academy programs, and strategic community investment initiatives.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-gray-700 pt-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-400">500K</div>
                  <div className="text-xs font-bold text-stone-400">Learners by 2030</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-400">50%</div>
                  <div className="text-xs font-bold text-stone-400">Leadership Diversity</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-[20px] p-6 shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col justify-between text-center">
              <div>
                <div className="text-5xl justify-center mb-4 flex">⚖️</div>
                <h3 className="text-xl font-bold text-sky-900 dark:text-white mb-2">Governance & Trust</h3>
                <p className="text-stone-500 dark:text-gray-300 text-sm leading-relaxed mb-6">Implementing responsible AI frameworks, comprehensive compliance programs, anti-corruption measures, and supplier ESG alignment.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-gray-700 pt-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-400">100%</div>
                  <div className="text-xs font-bold text-stone-400">AI Models Reviewed</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-400">80%</div>
                  <div className="text-xs font-bold text-stone-400">Suppliers ESG Aligned</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
{/* ================= TARGETS & ROADMAP SECTION ================= */}
<section className="w-full bg-white dark:bg-gray-900 py-[100px] transition-colors duration-300">
  <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[108px]">
    
    {/* Section Title */}
    <div className="text-center mb-[51px] relative">
      <h2 className="text-2xl sm:text-3xl font-semibold text-sky-900 dark:text-white font-sans leading-[64px]">
        Targets & Roadmap
      </h2>
      <div className="h-1 w-20 bg-teal-700 mx-auto mt-1 rounded-sm" />
    </div>

    {/* Timeline Container */}
    <div className="relative max-w-[1000px] mx-auto">
      {/* Central Axis Line (Perfectly centered on desktop) */}
      <div className="absolute left-8 sm:left-1/2 transform sm:-translate-x-1/2 top-0 bottom-0 w-1 bg-sky-900 dark:bg-sky-700" />

      {/* Item 1: 2027 (Badge Left, Card Right) */}
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between mb-[64px] group">
        {/* Left Side: Badge */}
        <div className="w-full sm:w-1/2 flex justify-start sm:justify-start sm:pl-4 items-center z-10 order-1">
          <div className="h-24 w-24 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold text-xl shadow-[0px_4px_20px_0px_rgba(66,184,131,0.30)] transition-transform duration-300 group-hover:scale-105">
            2027
          </div>
        </div>

        {/* Right Side: Content Card */}
        <div className="w-full sm:w-[836px] mt-4 sm:mt-0 pl-12 sm:pl-[36px] z-10 order-2">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-[0px_8px_32px_0px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-gray-700 transition duration-300 hover:shadow-md">
            <h3 className="text-xl font-bold text-sky-900 dark:text-teal-400 mb-[16px]">Near-term Targets</h3>
            <ul className="space-y-[12px] text-base text-stone-500 dark:text-gray-300">
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> ≥90% renewable electricity across all operations</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> PUE ≤1.25 for all data centers</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> 80% suppliers signed to ESG Code</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> Carbon neutral operations</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Item 2: 2030 (Card Left, Badge Right) */}
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between mb-[64px] group">
        {/* Left Side: Content Card */}
        <div className="w-full sm:w-[836px] pr-0 sm:pr-[36px] pl-12 sm:pl-0 z-10 order-2 sm:order-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-[0px_8px_32px_0px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-gray-700 transition duration-300 hover:shadow-md">
            <h3 className="text-xl font-bold text-sky-900 dark:text-teal-400 mb-[16px]">Long-term Vision</h3>
            <ul className="space-y-[12px] text-base text-stone-500 dark:text-gray-300">
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> SBTi Scope 1 & 2 emissions reduction</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> 50% water intensity reduction</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> 500k learners trained through Zoiko Academy</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> Net-zero carbon footprint</li>
            </ul>
          </div>
        </div>

        {/* Right Side: Badge */}
        <div className="w-full sm:w-1/2 flex justify-start sm:justify-end sm:pr-4 items-center z-10 order-1 sm:order-2 pl-12 sm:pl-0">
          <div className="h-24 w-24 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold text-xl shadow-[0px_4px_20px_0px_rgba(66,184,131,0.30)] transition-transform duration-300 group-hover:scale-105">
            2030
          </div>
        </div>
      </div>

      {/* Item 3: Annual (Badge Left, Card Right) */}
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between group">
        {/* Left Side: Badge */}
        <div className="w-full sm:w-1/2 flex justify-start sm:justify-start sm:pl-4 items-center z-10 order-1">
          <div className="h-24 w-24 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold text-xl shadow-[0px_4px_20px_0px_rgba(66,184,131,0.30)] transition-transform duration-300 group-hover:scale-105">
            Annual
          </div>
        </div>

        {/* Right Side: Content Card */}
        <div className="w-full sm:w-[836px] mt-4 sm:mt-0 pl-12 sm:pl-[36px] z-10 order-2">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-[0px_8px_32px_0px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-gray-700 transition duration-300 hover:shadow-md">
            <h3 className="text-xl font-bold text-sky-900 dark:text-teal-400 mb-[16px]">Ongoing Commitments</h3>
            <ul className="space-y-[12px] text-base text-stone-500 dark:text-gray-300">
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> 100% AI models reviewed for bias and ethics</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> Comprehensive DEI reporting and progress</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> Supplier ESG audits and assessments</li>
              <li className="flex items-start"><span className="text-emerald-400 font-bold mr-3">✓</span> Stakeholder engagement and reporting</li>
            </ul>
          </div>
        </div>
      </div>

    </div>

   

  </div>
</section>

      {/* ================= 6. IMPACT METRICS DASHBOARD ================= */}
      <section className="bg-sky-50 dark:bg-gray-800/40 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-sky-900 dark:text-white">Impact Metrics Dashboard</h2>
            <div className="mx-auto mt-3 h-1 w-20 bg-teal-700 rounded-full" />
          </div>

          <div className="mb-10 flex flex-wrap items-center gap-4 bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700">
            <div className="flex items-center space-x-2 text-sm text-sky-900 dark:text-gray-200 font-bold">
              <span>Region:</span>
              <select className="rounded-lg border border-slate-200 bg-white dark:bg-gray-900 dark:border-gray-700 text-slate-800 dark:text-white px-3 py-1.5 outline-none"><option>Global</option></select>
            </div>
            <div className="flex items-center space-x-2 text-sm text-sky-900 dark:text-gray-200 font-bold">
              <span>Year:</span>
              <select className="rounded-lg border border-slate-200 bg-white dark:bg-gray-900 dark:border-gray-700 text-slate-800 dark:text-white px-3 py-1.5 outline-none"><option>2024</option></select>
            </div>
            <div className="flex items-center space-x-2 text-sm text-sky-900 dark:text-gray-200 font-bold">
              <span>Pillar:</span>
              <select className="rounded-lg border border-slate-200 bg-white dark:bg-gray-900 dark:border-gray-700 text-slate-800 dark:text-white px-3 py-1.5 outline-none"><option>All Pillars</option></select>
            </div>
            <div className="sm:ml-auto flex flex-wrap gap-2 w-full sm:w-auto">
              <button className="flex-1 sm:flex-initial rounded-md bg-emerald-400 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-500">Download CSV</button>
              <button className="flex-1 sm:flex-initial rounded-md bg-emerald-400 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-500">API Access</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md border border-slate-100 dark:border-gray-700">
              <div className="text-sm font-bold text-stone-500 dark:text-gray-400">Renewable Energy</div>
              <div className="my-2 text-4xl font-bold text-sky-900 dark:text-white">87%</div>
              <div className="text-sm font-bold text-emerald-400">+12% vs 2023</div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md border border-slate-100 dark:border-gray-700">
              <div className="text-sm font-bold text-stone-500 dark:text-gray-400">PUE Efficiency</div>
              <div className="my-2 text-4xl font-bold text-sky-900 dark:text-white">1.28</div>
              <div className="text-sm font-bold text-emerald-400">-0.05 vs 2023</div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md border border-slate-100 dark:border-gray-700">
              <div className="text-sm font-bold text-stone-500 dark:text-gray-400">Water Intensity</div>
              <div className="my-2 text-4xl font-bold text-sky-900 dark:text-white">2.1L/kWh</div>
              <div className="text-sm font-bold text-emerald-400">-15% vs 2023</div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md border border-slate-100 dark:border-gray-700">
              <div className="text-sm font-bold text-stone-500 dark:text-gray-400">DEI Representation</div>
              <div className="my-2 text-4xl font-bold text-sky-900 dark:text-white">48%</div>
              <div className="text-sm font-bold text-emerald-400">+8% vs 2023</div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md border border-slate-100 dark:border-gray-700">
              <div className="text-sm font-bold text-stone-500 dark:text-gray-400">Learners Trained</div>
              <div className="my-2 text-4xl font-bold text-sky-900 dark:text-white">145K</div>
              <div className="text-sm font-bold text-emerald-400">+45K vs 2023</div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md border border-slate-100 dark:border-gray-700">
              <div className="text-sm font-bold text-stone-500 dark:text-gray-400">Supplier ESG Compliance</div>
              <div className="my-2 text-4xl font-bold text-sky-900 dark:text-white">72%</div>
              <div className="text-sm font-bold text-emerald-400">+18% vs 2023</div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 7. ESG IMPACT STORIES ================= */}
      <section className="bg-white dark:bg-gray-900 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-sky-900 dark:text-white">ESG Impact Stories</h2>
            <div className="h-1 w-20 bg-gradient-to-r from-emerald-400 to-fuchsia-700 mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-md border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div className="relative h-48 bg-slate-100 dark:bg-gray-700">
                <img className="h-full w-full object-cover" src="/images/sustainabilit/sus2.jpg" alt="Africa Cloud Green Initiative" />
                <span className="absolute top-4 right-4 rounded-full bg-emerald-400/90 px-3 py-1 text-xs font-bold text-white">Environmental</span>
              </div>
              <div className="p-6 flex-grow">
                <h3 className="text-xl font-bold text-sky-900 dark:text-white">Africa Cloud Green Initiative</h3>
                <div className="text-xs font-bold text-teal-700 dark:text-teal-400 my-1">Lagos • Nairobi • Accra</div>
                <p className="text-stone-500 dark:text-gray-300 text-sm mt-3 leading-relaxed">Pioneering renewable energy adoption across African data centers, reducing carbon emissions by 65% while expanding digital infrastructure access.</p>
              </div>
              <div className="p-6 pt-0 flex flex-wrap gap-2">
                <span className="rounded-full bg-sky-50 dark:bg-gray-900 dark:text-slate-200 px-3 py-1 text-xs font-bold text-sky-900">65% Carbon Reduction</span>
                <span className="rounded-full bg-sky-50 dark:bg-gray-900 dark:text-slate-200 px-3 py-1 text-xs font-bold text-sky-900">3 Cities</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-md border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div className="relative h-48 bg-stone-300 dark:bg-gray-700 flex items-center justify-center">
                <span className="absolute top-4 right-4 rounded-full bg-emerald-400/90 px-3 py-1 text-xs font-bold text-white">Innovation</span>
                <span className="text-slate-400 dark:text-gray-500"></span>
              </div>
              <div className="p-6 flex-grow">
                <h3 className="text-xl font-bold text-sky-900 dark:text-white">Green 5G Corridors</h3>
                <div className="text-xs font-bold text-teal-700 dark:text-teal-400 my-1">Madrid • London</div>
                <p className="text-stone-500 dark:text-gray-300 text-sm mt-3 leading-relaxed">Implementing energy-efficient 5G networks with AI-optimized power management, achieving 40% energy savings in high-traffic corridors.</p>
              </div>
              <div className="p-6 pt-0 flex flex-wrap gap-2">
                <span className="rounded-full bg-sky-50 dark:bg-gray-900 dark:text-slate-200 px-3 py-1 text-xs font-bold text-sky-900">40% Energy Savings</span>
                <span className="rounded-full bg-sky-50 dark:bg-gray-900 dark:text-slate-200 px-3 py-1 text-xs font-bold text-sky-900">2 Cities</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-md border border-slate-100 dark:border-gray-700 flex flex-col justify-between">
              <div className="relative h-48 bg-slate-100 dark:bg-gray-700">
                <img className="h-full w-full object-cover" src="/images/sustainabilit/sus1.jpg" alt="Digital Inclusion Initiative" />
                <span className="absolute top-4 right-4 rounded-full bg-emerald-400/90 px-3 py-1 text-xs font-bold text-white">Social</span>
              </div>
              <div className="p-6 flex-grow">
                <h3 className="text-xl font-bold text-sky-900 dark:text-white">Digital Inclusion Initiative</h3>
                <div className="text-xs font-bold text-teal-700 dark:text-teal-400 my-1">Sacramento • Toronto • Cape Town</div>
                <p className="text-stone-500 dark:text-gray-300 text-sm mt-3 leading-relaxed">Bridging the digital divide through Zoiko Academy programs, training 50,000+ individuals in digital skills and financial literacy.</p>
              </div>
              <div className="p-6 pt-0 flex flex-wrap gap-2">
                <span className="rounded-full bg-sky-50 dark:bg-gray-900 dark:text-slate-200 px-3 py-1 text-xs font-bold text-sky-900">50K+ Trained</span>
                <span className="rounded-full bg-sky-50 dark:bg-gray-900 dark:text-slate-200 px-3 py-1 text-xs font-bold text-sky-900">85% Employment Rate</span>
              </div>
            </div>
          </div>
         
          
        </div>
      </section>

      {/* ================= 8. RESPONSIBLE AI ================= */}
      <section className="bg-fuchsia-50/50 dark:bg-gray-800/20 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-sky-900 dark:text-white">Responsible AI</h2>
            <div className="h-1 w-20 bg-gradient-to-r from-emerald-400 to-fuchsia-700 mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-slate-100 dark:border-gray-700 text-center">
              <div className="text-4xl mb-3">🎯</div>
              <h4 className="font-bold text-sky-900 dark:text-white mb-2">Risk Assessment</h4>
              <p className="text-sm text-stone-500 dark:text-gray-300 leading-relaxed">Model risk tiers with comprehensive bias testing and privacy-by-design principles.</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-slate-100 dark:border-gray-700 text-center">
              <div className="text-4xl mb-3">📄</div>
              <h4 className="font-bold text-sky-900 dark:text-white mb-2">Documentation</h4>
              <p className="text-sm text-stone-500 dark:text-gray-300 leading-relaxed">Model cards and bias test summaries ensuring transparency and accountability.</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-slate-100 dark:border-gray-700 text-center">
              <div className="text-4xl mb-3">👥</div>
              <h4 className="font-bold text-sky-900 dark:text-white mb-2">Governance</h4>
              <p className="text-sm text-stone-500 dark:text-gray-300 leading-relaxed">AI Review Board with clear escalation protocols and ethical oversight.</p>
            </div>
          </div>
          <div className="flex justify-center">
            <button className="w-full sm:w-auto bg-teal-700 hover:bg-teal-800 text-white font-bold px-6 py-3.5 rounded-lg text-sm shadow transition">
              Read the Responsible AI Standard
            </button>
          </div>
        </div>
      </section>

      {/* ================= 9. CERTIFICATIONS & GLOBAL STANDARDS ================= */}
      <section className="w-full bg-gradient-to-br from-sky-900 to-slate-900 py-16 px-4 sm:px-6 lg:px-8 dark:from-slate-950 dark:to-gray-900 text-center">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-10 tracking-tight">
            Certifications & Global Standards
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-4 justify-center">
            {[
              { label: 'UN SDGs', icon: '🎯' },
              { label: 'SBTi', icon: '🌱' },
              { label: 'ISO 14001', icon: '🌍' },
              { label: 'ISO 27001', icon: '🔒' },
              { label: 'SOC 2', icon: '✅' },
              { label: 'CDP', icon: '📊' },
              { label: 'UNGC', icon: '🤝' },
              { label: 'TCFD', icon: '📈' },
              { label: 'GRI', icon: '📋' }
            ].map((item, idx) => (
              <div 
                key={idx} 
                className="flex flex-col justify-center items-center h-36 bg-white/10 border border-white/10 hover:border-white/30 backdrop-blur-md rounded-xl p-3 transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="text-3xl mb-3 filter drop-shadow transition-transform group-hover:scale-110">
                  {item.icon}
                </div>
                <span className="text-xs font-bold tracking-wider text-slate-100 text-center leading-tight">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 10. SUPPLY CHAIN & CIRCULARITY ================= */}
      <section className="bg-emerald-50/60 dark:bg-gray-900 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">Supply Chain & Circularity</h2>
            <p className="mt-4 text-sm sm:text-base text-stone-500 dark:text-gray-300 leading-relaxed">
              Our comprehensive Supplier Code ensures ESG alignment across our global supply chain through regular audits, remediation programs, conflict mineral compliance, and circular procurement practices.
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-400">72%</div>
              <div className="text-sm text-stone-500 dark:text-gray-400 font-bold mt-1">Suppliers ESG Compliant</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-400">100%</div>
              <div className="text-sm text-stone-500 dark:text-gray-400 font-bold mt-1">Conflict Mineral Audited</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-400">85%</div>
              <div className="text-sm text-stone-500 dark:text-gray-400 font-bold mt-1">Circular Procurement</div>
            </div>

            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-4 border-emerald-400 shrink-0">
              <div className="absolute -top-3.5 bg-emerald-400 text-white rounded-full px-2 py-0.5 text-[9px] font-bold">Design</div>
              <div className="absolute -right-5 bg-emerald-400 text-white rounded-full px-2 py-0.5 text-[9px] font-bold">Source</div>
              <div className="absolute -bottom-3.5 bg-emerald-400 text-white rounded-full px-2 py-0.5 text-[9px] font-bold">Use</div>
              <div className="absolute -left-6 bg-emerald-400 text-white rounded-full px-2 py-0.5 text-[9px] font-bold">Recycle</div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Life Cycle</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 11. REPORTING & ASSURANCE ================= */}
      <section className="bg-sky-50/50 py-20 px-4 sm:px-6 lg:px-8 dark:bg-gray-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-sky-900 dark:text-white">Reporting & Assurance</h2>
            <div className="h-1 w-20 bg-gradient-to-r from-emerald-400 to-fuchsia-700 mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'ESG Report 2024', icon: '📊', desc: 'Comprehensive annual sustainability reporting with third-party assurance.' },
              { title: 'TCFD Climate Report', icon: '☁️', desc: 'Climate-related financial disclosures following TCFD recommendations.' },
              { title: 'Modern Slavery Statement', icon: '⚖️', desc: 'Annual statement on efforts to prevent modern slavery in operations.' },
              { title: 'CDP Response', icon: '📈', desc: 'Carbon Disclosure Project climate change and water security responses.' }
            ].map((report, idx) => (
              <div 
                key={idx} 
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-slate-100 dark:border-gray-700 flex flex-col justify-between text-center transition hover:shadow-lg"
              >
                <div>
                  <div className="text-4xl justify-center mb-4 flex">{report.icon}</div>
                  <h3 className="text-lg font-bold text-sky-900 dark:text-white mb-2 leading-snug">
                    {report.title}
                  </h3>
                  <p className="text-stone-500 dark:text-gray-300 text-sm font-normal leading-relaxed mb-6">
                    {report.desc}
                  </p>
                </div>
                <div>
                  <button className="w-full sm:w-auto bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 dark:hover:text-white font-bold px-4 py-2 rounded-lg text-sm transition duration-200">
                    Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 12. JOIN OUR MISSION CTA ================= */}
      <section className="bg-gradient-to-r from-indigo-950 via-teal-700 to-teal-400 py-16 px-4 sm:px-6 lg:px-8 text-white dark:from-slate-950 dark:via-teal-900 dark:to-slate-900">
        <div className="max-w-[1224px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold">Join Our Mission</h2>
            <div className="h-1 w-20 bg-teal-700 mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 backdrop-blur-md flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-3">💼</div>
                <h3 className="text-xl font-bold mb-2">For Clients</h3>
                <p className="text-sm text-white/90 leading-relaxed">Green cloud and AI design workshops to optimize your environmental impact while enhancing performance.</p>
              </div>
              <a href="#" className="text-emerald-400 text-sm font-bold mt-6 hover:underline block">Talk to the Sustainability Office →</a>
            </div>

            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 backdrop-blur-md flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-3">🤝</div>
                <h3 className="text-xl font-bold mb-2">For Partners</h3>
                <p className="text-sm text-white/90 leading-relaxed">ESG co-innovation challenges to develop sustainable technology solutions for global impact.</p>
              </div>
              <a href="#" className="text-emerald-400 text-sm font-bold mt-6 hover:underline block">Propose an ESG Partnership →</a>
            </div>

            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 backdrop-blur-md flex flex-col justify-between">
              <div>
                <div className="text-4xl mb-3">🌟</div>
                <h3 className="text-xl font-bold mb-2">For Talent</h3>
                <p className="text-sm text-white/90 leading-relaxed">ESG and impact career opportunities to shape the future of sustainable technology.</p>
              </div>
              <a href="#" className="text-emerald-400 text-sm font-bold mt-6 hover:underline block">See ESG Roles →</a>
            </div>
          </div>
        </div>
      </section>
<section className="w-full bg-zinc-100 py-16 px-6 md:px-15 transition-colors duration-300 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">

        {/* ================= LEFT COLUMN: DETAILS ================= */}
        <div className="flex flex-col gap-12 pt-8 lg:max-w-[552px]">
          <div className="flex flex-col gap-[34px]">
            <h2 className="text-zinc-800 dark:text-white text-xl lg:text-[32px] font-bold leading-8 lg:leading-9">
              Ready to Transform
              <br />
              Your Business?
            </h2>
            <p className="text-neutral-600 dark:text-gray-300 text-base lg:text-lg font-normal leading-7">
              Connect with our global team of experts to discuss your digital
              <br className="hidden lg:block" />
              transformation journey and discover how we can accelerate your
              <br className="hidden lg:block" />
              success.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {/* Email */}
            <div className="flex items-start gap-6">
              <div className="w-10 h-10 md:w-14 md:h-14 bg-teal-700 rounded-xl border border-zinc-800 dark:border-gray-700 flex items-center justify-center shrink-0">
                <img
                  src="/images/about/SVG.svg"
                  alt="Email Icon"
                  className="w-5 h-5 md:w-6 md:h-6 dark:brightness-0 dark:invert"
                />
              </div>
              <div className="flex flex-col mt-1 lg:gap-1">
                <h4 className="text-zinc-800 dark:text-white text-base lg:text-lg font-semibold leading-7">
                  Email Us
                </h4>
                <a
                  href="mailto:hello@zoikodigital.com"
                  className="text-zinc-500 dark:text-teal-400 text-sm lg:text-base font-normal leading-6 hover:text-sky-900 dark:hover:text-teal-300 transition-colors"
                >
                  hello@zoikodigital.com
                </a>
                <span className="text-zinc-400 dark:text-gray-400 text-xs lg:text-sm font-normal leading-6 mt-0 lg:mt-1">
                  Response within 4 hours
                </span>
              </div>
            </div>

            {/* Call */}
            <div className="flex items-start gap-6">
              <div className="w-10 h-10 md:w-14 md:h-14 bg-teal-700 rounded-xl border border-zinc-800 dark:border-gray-700 flex items-center justify-center shrink-0">
                <img
                  src="/images/about/SVG-1.svg"
                  alt="Phone Icon"
                  className="w-5 h-5 md:w-6 md:h-6 dark:brightness-0 dark:invert"
                />
              </div>
              <div className="flex flex-col mt-1 lg:gap-1">
                <h4 className="text-zinc-800 dark:text-white text-base lg:text-lg font-semibold leading-7">
                  Call Us
                </h4>
                <a
                  href="tel:+15551234567"
                  className="text-zinc-500 dark:text-teal-400 text-sm lg:text-base font-normal leading-6 hover:text-sky-900 dark:hover:text-teal-300 transition-colors"
                >
                  +1 (555) 123-4567
                </a>
                <span className="text-zinc-400 dark:text-gray-400 text-xs lg:text-sm font-normal leading-6 mt-0 lg:mt-1">
                  24/7 Support Available
                </span>
              </div>
            </div>

            {/* Chat */}
            <div className="flex items-start gap-6">
              <div className="w-10 h-10 md:w-14 md:h-14 bg-teal-700 rounded-xl border border-zinc-800 dark:border-gray-700 flex items-center justify-center shrink-0">
                <img
                  src="/images/about/SVG-2.svg"
                  alt="Chat Icon"
                  className="w-5 h-5 md:w-6 md:h-6 dark:brightness-0 dark:invert"
                />
              </div>
              <div className="flex flex-col mt-1 lg:gap-1">
                <h4 className="text-zinc-800 dark:text-white text-base lg:text-lg font-semibold leading-7">
                  Live Chat
                </h4>
                <span className="text-zinc-500 dark:text-teal-400 text-sm lg:text-base font-normal leading-6">
                  Instant Support
                </span>
                <div className="flex items-center gap-2 mt-0 lg:mt-1">
                  <span className="text-zinc-400 dark:text-gray-400 text-xs lg:text-sm font-normal leading-6">
                    Online now
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: INTERACTIVE FORM ================= */}
        <div className="bg-white dark:bg-gray-800 rounded-[20px] p-8 md:p-10 border border-neutral-300 dark:border-gray-700 w-full lg:max-w-[572px] lg:ml-auto shadow-sm dark:shadow-black/20 transition-colors duration-300">
          <form className="flex flex-col gap-6">
            
            <div className="flex flex-col gap-[6px]">
              <label className="text-zinc-800 dark:text-gray-200 text-sm font-semibold leading-6">
                Full Name
              </label>
              <input
                type="text"
                className="w-full h-12 px-4 bg-neutral-100 dark:bg-gray-900 text-zinc-800 dark:text-white rounded-lg border border-stone-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-sky-900 dark:focus:ring-teal-500 focus:border-transparent transition-all"
                placeholder=""
              />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className="text-zinc-800 dark:text-gray-200 text-sm font-semibold leading-6">
                Business Email
              </label>
              <input
                type="email"
                className="w-full h-12 px-4 bg-neutral-100 dark:bg-gray-900 text-zinc-800 dark:text-white rounded-lg border border-stone-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-sky-900 dark:focus:ring-teal-500 focus:border-transparent transition-all"
                placeholder=""
              />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className="text-zinc-800 dark:text-gray-200 text-sm font-semibold leading-6">
                Company
              </label>
              <input
                type="text"
                className="w-full h-12 px-4 bg-neutral-100 dark:bg-gray-900 text-zinc-800 dark:text-white rounded-lg border border-stone-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-sky-900 dark:focus:ring-teal-500 focus:border-transparent transition-all"
                placeholder=""
              />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className="text-zinc-800 dark:text-gray-200 text-sm font-semibold leading-6">
                Service Interest
              </label>
              <div className="relative">
                <select
                  defaultValue=""
                  className="w-full h-14 px-4 bg-neutral-100 dark:bg-gray-900 rounded-lg border border-stone-300 dark:border-gray-700 appearance-none text-zinc-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-900 dark:focus:ring-teal-500 focus:border-transparent transition-all"
                >
                  <option value="" disabled className="text-neutral-400 dark:text-gray-500">
                    Select a service
                  </option>
                  <option value="cloud">Cloud Solutions</option>
                  <option value="web">Web Development</option>
                  <option value="compliance">Compliance</option>
                  <option value="other">Other</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-zinc-500 dark:text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className="text-zinc-800 dark:text-gray-200 text-sm font-semibold leading-6">
                Project Budget
              </label>
              <div className="relative">
                <select
                  defaultValue=""
                  className="w-full h-14 px-4 bg-neutral-100 dark:bg-gray-900 rounded-lg border border-stone-300 dark:border-gray-700 appearance-none text-zinc-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-900 dark:focus:ring-teal-500 focus:border-transparent transition-all"
                >
                  <option value="" disabled className="text-neutral-400 dark:text-gray-500">
                    Select budget range
                  </option>
                  <option value="small">Under $10,000</option>
                  <option value="medium">$10,000 - $50,000</option>
                  <option value="large">$50,000+</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-zinc-500 dark:text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className="text-zinc-800 dark:text-gray-200 text-sm font-semibold leading-6">
                Project Details
              </label>
              <textarea
                className="w-full h-28 p-4 bg-neutral-100 dark:bg-gray-900 rounded-lg border border-stone-300 dark:border-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-sky-900 dark:focus:ring-teal-500 focus:border-transparent transition-all text-zinc-800 dark:text-white placeholder-neutral-400 dark:placeholder-gray-500"
                placeholder="Tell us about your project requirements, timeline, and objectives..."
              ></textarea>
            </div>

            <Link href="/help-support"
              type="button"
              className="mt-4 w-56 h-14 self-start bg-linear-57 from-indigo-950 via-teal-700 to-teal-400 hover:from-teal-600 hover:to-indigo-900 dark:from-teal-600 dark:via-teal-700 dark:to-teal-500 text-white text-base font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center"
            >Start Your Project</Link>
          </form>
        </div>

      </div>
    </section>


    </div>
  );
}