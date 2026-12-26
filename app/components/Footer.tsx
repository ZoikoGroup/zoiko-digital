"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface FooterLinkItem {
  label: string;
  href: string;
  multiline?: boolean;
}

interface FooterColumn {
  title: string;
  icon: string;
  href: string;
  overview?: FooterLinkItem;
  links: FooterLinkItem[];
}

const ROW_ONE_COLUMNS: FooterColumn[] = [
  {
    title: "Digital Engineering",
    icon: "/images/header-footer/icon-foot-eng.svg",
    href: "/web-app-development",
    overview: {
      label: "Digital Engineering overview",
      href: "/services-solutions",
    },
    links: [
      { label: "Web development", href: "/web-app-development" },
      { label: "Mobile app development", href: "/mobile-app-development" },
      { label: "Software engineering", href: "/saas-development" },
      { label: "Systems integration", href: "/resources/apis" },
    ],
  },
  {
    title: "Cloud & Infrastructure",
    icon: "/images/header-footer/icon-foot-cloud.svg",
    href: "/it-infrastructure",
    overview: {
      label: "Cloud & Infrastructure overview",
      href: "/it-infrastructure",
      multiline: true,
    },
    links: [
      { label: "Cloud infrastructure", href: "/it-infrastructure" },
      { label: "IT infrastructure", href: "/Infrastructure" },
      { label: "DevOps & automation", href: "/managed-it-services" },
      { label: "Managed IT", href: "/managed-it-services" },
    ],
  },
  {
    title: "Digital Experience",
    icon: "/images/header-footer/icon-foot-exp.svg",
    href: "/branding-and-marketing",
    overview: {
      label: "Digital Experience overview",
      href: "/branding-and-marketing",
    },
    links: [
      { label: "UI/UX design", href: "/web-app-development" },
      { label: "Branding & marketing", href: "/branding-and-marketing" },
      { label: "Digital marketing", href: "/business-and-marketing" },
      { label: "Printing & signage", href: "/printing-signage" },
    ],
  },
  {
    title: "Trust & Operations",
    icon: "/images/header-footer/icon-foot-trust.svg",
    href: "/trust-center",
    overview: {
      label: "Trust & Operations overview",
      href: "/trust-center",
    },
    links: [
      { label: "Compliance & RegTech", href: "/compliance-technology" },
      { label: "Digital operations", href: "/managed-it-services" },
      { label: "Cybersecurity", href: "/incident-response" },
    ],
  },
  {
    title: "Solutions",
    icon: "/images/header-footer/icon-foot-solutions.svg",
    href: "/services-solutions",
    overview: {
      label: "Solutions overview",
      href: "/services-solutions",
    },
    links: [
      { label: "Digital transformation", href: "/services-solutions" },
      { label: "Business process automation", href: "/enterprise-saas" },
      { label: "Legacy modernization", href: "/it-infrastructure" },
      { label: "Digital commerce", href: "/e-commerce-development" },
      { label: "Enterprise platforms", href: "/enterprise-saas" },
      { label: "Cloud migration", href: "/it-infrastructure" },
      { label: "Managed operations", href: "/managed-it-services" },
      { label: "Regulatory compliance", href: "/compliance-technology" },
      { label: "Secure digital operations", href: "/trust-center" },
    ],
  },
  {
    title: "Industries",
    icon: "/images/header-footer/icon-foot-industries.svg",
    href: "/industry-focused-digital-solutions-zoiko-web-services",
    overview: {
      label: "Industries overview",
      href: "/industry-focused-digital-solutions-zoiko-web-services",
    },
    links: [
      { label: "Retail & e-commerce", href: "/e-commerce-development" },
      { label: "Financial services", href: "/financial-services-fintech" },
      { label: "Telecommunications", href: "/telecommunication" },
      { label: "Healthcare", href: "/healthcare-life-science" },
      { label: "Professional services", href: "/professional-services" },
      { label: "Public sector", href: "/government-public-sector" },
      { label: "Real estate", href: "/industry-focused-digital-solutions-zoiko-web-services" },
      { label: "Transportation & logistics", href: "/travel-mobility" },
      { label: "Media & entertainment", href: "/media-entertainment" },
    ],
  },
];

const ROW_TWO_COLUMNS: FooterColumn[] = [
  {
    title: "Work",
    icon: "/images/header-footer/icon-foot-work.svg",
    href: "/case-studies",
    overview: { label: "Work overview", href: "/case-studies" },
    links: [
      { label: "Case studies", href: "/case-studies" },
      { label: "Portfolio", href: "/case-studies" },
      { label: "Client stories", href: "/case-studies" },
    ],
  },
  {
    title: "Resources",
    icon: "/images/header-footer/icon-foot-resources.svg",
    href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
    overview: {
      label: "Resources overview",
      href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
    },
    links: [
      { label: "Insights", href: "/resources/blog" },
      { label: "Guides", href: "/white-paper" },
      { label: "FAQs", href: "/resources/help-center" },
      { label: "Webinars", href: "/Webinar-and-digital" },
    ],
  },
  {
    title: "Customer Support",
    icon: "/images/header-footer/icon-foot-support.svg",
    href: "/help-support",
    overview: {
      label: "Customer Support overview",
      href: "/help-support",
    },
    links: [
      { label: "Documentation", href: "/resources/documentation" },
      { label: "Contact support", href: "/support-portal" },
      { label: "Service Status", href: "/trust-center" },
      { label: "Sign In", href: "/sign-in" },
    ],
  },
  {
    title: "Company",
    icon: "/images/header-footer/icon-foot-company.svg",
    href: "/about",
    overview: { label: "Company overview", href: "/about" },
    links: [
      { label: "About us", href: "/about" },
      { label: "Leadership", href: "/leadership" },
      { label: "Global presence", href: "/global-presence" },
      {
        label: "Partners & ecosystem",
        href: "/partner-ecosystem-for-digital-growth-zoiko-web-services",
      },
      { label: "Careers", href: "/carrers" },
      { label: "Contact us", href: "/request-a-demo" },
    ],
  },
  {
    title: "Ecosystem & Regions",
    icon: "/images/header-footer/icon-foot-ecosystem.svg",
    href: "/partner-ecosystem-for-digital-growth-zoiko-web-services",
    links: [
      {
        label: "Zoiko Ecosystem",
        href: "/partner-ecosystem-for-digital-growth-zoiko-web-services",
      },
      { label: "Global / English", href: "/global-presence" },
      { label: "Global Presence", href: "/global-presence" },
    ],
  },
  {
    title: "Pricing & Sales",
    icon: "/images/header-footer/icon-foot-pricing.svg",
    href: "/pricing-packages",
    links: [
      { label: "Pricing & Packages", href: "/pricing-packages" },
      { label: "Request a Consultation", href: "/request-a-demo" },
    ],
  },
];

const SOCIAL_LINKS = [
  {
    label: "Zoiko Digital on LinkedIn",
    icon: "/images/header-footer/icon-social-linkedin.svg",
    href: "https://linkedin.com",
  },
  {
    label: "Zoiko Digital on YouTube",
    icon: "/images/header-footer/icon-social-youtube.svg",
    href: "https://youtube.com",
  },
  {
    label: "Zoiko Digital on Instagram",
    icon: "/images/header-footer/icon-social-instagram.svg",
    href: "https://instagram.com",
  },
  {
    label: "Zoiko Digital on Facebook",
    icon: "/images/header-footer/icon-social-facebook.svg",
    href: "https://facebook.com",
  },
  {
    label: "Zoiko Digital on X",
    icon: "/images/header-footer/icon-social-x.svg",
    href: "https://x.com",
  },
];

const HEADQUARTERS = [
  {
    title: "Global Headquarters",
    lines: ["Sacramento, California,", "United States"],
  },
  {
    title: "European Headquarters (UK)",
    lines: ["London, United Kingdom"],
  },
  {
    title: "Pan-African Headquarters",
    lines: ["Johannesburg, South Africa"],
  },
  {
    title: "Pan-Asian Headquarters",
    lines: ["Bengaluru, India"],
  },
];

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms-of-service" },
  { label: "Cookies", href: "/cookie-policy" },
  { label: "Cookie Settings", href: "/cookie-policy" },
  { label: "Accessibility", href: "/accessibility-statement" },
  { label: "Security Reporting", href: "/incident-response" },
  { label: "Sitemap", href: "/services-solutions" },
];

export default function Footer() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string) => {
    setOpenSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const renderColumn = (col: FooterColumn) => (
    <div key={col.title} className="flex flex-col">
      <Link
        href={col.href}
        className="mb-[16px] flex items-center gap-[8px] text-[15px] font-semibold leading-[19.5px] text-white transition-colors hover:text-[#9FF0DF]"
      >
        <Image
          src={col.icon}
          alt=""
          width={18}
          height={18}
          className="h-[18px] w-[18px] shrink-0"
        />
        <span>{col.title}</span>
      </Link>

      <ul className="flex flex-col gap-[10px]">
        {col.overview && (
          <li>
            <Link
              href={col.overview.href}
              className="block text-[14px] font-medium leading-[20.3px] text-white transition-colors hover:text-[#9FF0DF]"
            >
              {col.overview.multiline ? (
                <>
                  Cloud &amp; Infrastructure
                  <br />
                  overview
                </>
              ) : (
                col.overview.label
              )}
            </Link>
          </li>
        )}
        {col.links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="block text-[14px] font-normal leading-[20.3px] text-[#C3D5E4] transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  const allColumns = [...ROW_ONE_COLUMNS, ...ROW_TWO_COLUMNS];

  return (
    <footer className="w-full font-sans text-[#C3D5E4]">
      {/* ================= MAIN DARK FOOTER (Figma node 4384:2901, #102B43) ================= */}
      <div className="w-full bg-[#102B43]">
        <div className="mx-auto w-full max-w-[1440px] px-6 lg:px-[48px]">
          {/* Top Brand + Social Strip (Figma node 4384:2902, h=165px) */}
          <div className="flex flex-col items-start gap-6 border-b border-[#35506A] py-[40px] md:flex-row md:items-center md:gap-[32px]">
            <Link
              href="/"
              className="flex h-[84px] w-[204px] shrink-0 items-center justify-center rounded-[12px] bg-white px-[18px] py-[14px]"
            >
              <Image
                src="/images/ZoikoDigital_Logo-2048x737.png"
                alt="Zoiko Digital"
                width={168}
                height={56}
                className="h-auto w-full max-h-[56px] object-contain"
              />
            </Link>

            <p className="max-w-[440px] text-[16px] font-normal leading-[24px] text-[#D5E3EE] sm:text-[17px] sm:leading-[25.5px]">
              Digital engineering, technology solutions and digital
              <br className="hidden sm:inline" /> transformation.
            </p>

            <div className="flex shrink-0 items-center gap-2.5 lg:gap-[12px] md:ml-auto">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-[44px] w-[44px] items-center justify-center rounded-[10px] border border-[#3D5B76] bg-transparent transition-colors hover:border-[#9FF0DF] hover:bg-white/10"
                >
                  <Image
                    src={social.icon}
                    alt=""
                    width={19}
                    height={19}
                    className="h-[19px] w-[19px]"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Desktop & Tablet 6-Column Link Matrices (Figma nodes 4384:2929 & 4384:3061) */}
          <div className="hidden md:block">
            <nav
              aria-label="Footer services, solutions and industries"
              className="grid grid-cols-3 gap-x-[24px] gap-y-10 py-[40px] lg:grid-cols-6"
            >
              {ROW_ONE_COLUMNS.map(renderColumn)}
            </nav>

            <nav
              aria-label="Footer company, resources and support"
              className="grid grid-cols-3 gap-x-[24px] gap-y-10 border-t border-[#35506A] py-[40px] lg:grid-cols-6"
            >
              {ROW_TWO_COLUMNS.map(renderColumn)}
            </nav>
          </div>

          {/* Mobile Collapsible Accordions */}
          <div className="divide-y divide-[#35506A] py-4 md:hidden">
            {allColumns.map((col) => {
              const isOpen = !!openSections[col.title];
              return (
                <div key={col.title} className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleSection(col.title)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between text-left"
                  >
                    <span className="flex items-center gap-[8px] text-[15px] font-semibold text-white">
                      <Image
                        src={col.icon}
                        alt=""
                        width={18}
                        height={18}
                        className="h-[18px] w-[18px] shrink-0"
                      />
                      <span>{col.title}</span>
                    </span>
                    <Image
                      src="/images/header-footer/icon-chevron-light.svg"
                      alt=""
                      width={14}
                      height={14}
                      className={`h-[14px] w-[14px] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <ul className="mt-3 ml-6 flex flex-col gap-2 border-l border-[#35506A] pl-3">
                      {col.overview && (
                        <li>
                          <Link
                            href={col.overview.href}
                            className="block py-0.5 text-[14px] font-medium text-white"
                          >
                            {col.overview.label}
                          </Link>
                        </li>
                      )}
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            className="block py-0.5 text-[14px] text-[#C3D5E4] hover:text-white"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {/* Headquarters Strip (Figma node 4384:3178, 4 cards) */}
          <div className="grid grid-cols-1 gap-[24px] pb-[48px] pt-2 sm:grid-cols-2 lg:grid-cols-4 lg:pt-0">
            {HEADQUARTERS.map((hq) => (
              <div
                key={hq.title}
                className="flex min-h-[106.84px] items-start gap-[16px] rounded-[16px] border border-[#3D5B76] bg-[#1A3A55] p-[20px]"
              >
                <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#207373]">
                  <Image
                    src="/images/header-footer/icon-hq-pin.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-[20px] w-[20px]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-[20.25px] text-white">
                    {hq.title}
                  </p>
                  <p className="mt-[4px] text-[14px] font-normal leading-[20.3px] text-[#C3D5E4]">
                    {hq.lines.map((line, i) => (
                      <React.Fragment key={line}>
                        {i > 0 && <br />}
                        {line}
                      </React.Fragment>
                    ))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= BOTTOM LEGAL BAR (Figma node 4384:2849, #111A3A, min-h=72px) ================= */}
      <div className="w-full bg-[#111A3A]">
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-4 lg:flex-row lg:items-center lg:gap-6 lg:px-[48px]">
          <div className="flex flex-wrap items-center gap-x-[20px] gap-y-2 lg:shrink-0 lg:flex-nowrap">
            <Link
              href="/global-presence"
              className="flex items-center gap-[8px] whitespace-nowrap text-[14px] font-medium leading-[21px] text-white hover:text-[#9FF0DF]"
            >
              <Image
                src="/images/header-footer/icon-globe.svg"
                alt=""
                width={16}
                height={16}
                className="h-[16px] w-[16px] shrink-0"
              />
              <span>Global / English</span>
            </Link>

            <nav
              aria-label="Legal links"
              className="flex flex-wrap items-center gap-x-[18px] gap-y-2 lg:flex-nowrap"
            >
              {LEGAL_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="whitespace-nowrap text-[14px] font-normal leading-[21px] text-[#C3D5E4] transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <p className="text-[12.5px] font-normal leading-[18px] text-[#C3D5E4] lg:max-w-[440px] lg:text-right">
            © 2026 Zoiko Digital. Zoiko Digital is a trading name for Zoiko Tech
            Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
