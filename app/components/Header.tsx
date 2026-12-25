"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavDropdownItem {
  label: string;
  href: string;
}

interface ServiceMegaItem {
  label: string;
  description: string;
  icon: string;
  href: string;
}

interface ServiceMegaColumn {
  heading: string;
  items: ServiceMegaItem[];
}

const SERVICES_MEGA_COLUMNS: ServiceMegaColumn[] = [
  {
    heading: "Digital engineering",
    items: [
      {
        label: "Web development",
        description: "Websites and web apps",
        icon: "/images/header-footer/icon-svc-web.svg",
        href: "/web-app-development",
      },
      {
        label: "Mobile app development",
        description: "Apps for iOS and Android",
        icon: "/images/header-footer/icon-svc-mobile.svg",
        href: "/mobile-app-development",
      },
      {
        label: "Software engineering",
        description: "Custom business software",
        icon: "/images/header-footer/icon-svc-software.svg",
        href: "/saas-development",
      },
      {
        label: "Systems integration",
        description: "Connect tools and data",
        icon: "/images/header-footer/icon-svc-integration.svg",
        href: "/resources/apis",
      },
    ],
  },
  {
    heading: "Cloud & infrastructure",
    items: [
      {
        label: "Cloud infrastructure",
        description: "Cloud setup and hosting",
        icon: "/images/header-footer/icon-svc-cloud.svg",
        href: "/it-infrastructure",
      },
      {
        label: "IT infrastructure",
        description: "Networks and servers",
        icon: "/images/header-footer/icon-svc-it.svg",
        href: "/Infrastructure",
      },
      {
        label: "DevOps & automation",
        description: "Build and release pipelines",
        icon: "/images/header-footer/icon-svc-devops.svg",
        href: "/managed-it-services",
      },
      {
        label: "Managed IT",
        description: "Day-to-day IT management",
        icon: "/images/header-footer/icon-svc-managed.svg",
        href: "/managed-it-services",
      },
    ],
  },
  {
    heading: "Digital experience",
    items: [
      {
        label: "UI/UX design",
        description: "Research and interfaces",
        icon: "/images/header-footer/icon-svc-uiux.svg",
        href: "/web-app-development",
      },
      {
        label: "Branding & marketing",
        description: "Identity and campaigns",
        icon: "/images/header-footer/icon-svc-brand.svg",
        href: "/branding-and-marketing",
      },
      {
        label: "Digital marketing",
        description: "Search, social and content",
        icon: "/images/header-footer/icon-svc-marketing.svg",
        href: "/business-and-marketing",
      },
      {
        label: "Printing & signage",
        description: "Print and physical signs",
        icon: "/images/header-footer/icon-svc-print.svg",
        href: "/printing-signage",
      },
    ],
  },
  {
    heading: "Trust & operations",
    items: [
      {
        label: "Compliance & RegTech",
        description: "Regulatory technology",
        icon: "/images/header-footer/icon-svc-compliance.svg",
        href: "/compliance-technology",
      },
      {
        label: "Digital operations",
        description: "Running digital processes",
        icon: "/images/header-footer/icon-svc-ops.svg",
        href: "/managed-it-services",
      },
      {
        label: "Cybersecurity",
        description: "Protect systems and data",
        icon: "/images/header-footer/icon-svc-cyber.svg",
        href: "/incident-response",
      },
    ],
  },
];

const SOLUTIONS_MEGA_COLUMNS: ServiceMegaColumn[] = [
  {
    heading: "Transform",
    items: [
      {
        label: "Digital transformation",
        description: "Modernize how your business works",
        icon: "/images/header-footer/icon-sol-transform.svg",
        href: "/services-solutions",
      },
      {
        label: "Business process automation",
        description: "Take manual steps out of workflows",
        icon: "/images/header-footer/icon-sol-automation.svg",
        href: "/enterprise-saas",
      },
      {
        label: "Legacy modernization",
        description: "Update or replace aging systems",
        icon: "/images/header-footer/icon-sol-legacy.svg",
        href: "/it-infrastructure",
      },
    ],
  },
  {
    heading: "Build & scale",
    items: [
      {
        label: "Digital commerce",
        description: "Sell and serve customers online",
        icon: "/images/header-footer/icon-sol-commerce.svg",
        href: "/e-commerce-development",
      },
      {
        label: "Enterprise platforms",
        description: "Shared systems for large teams",
        icon: "/images/header-footer/icon-sol-enterprise.svg",
        href: "/enterprise-saas",
      },
      {
        label: "Cloud migration",
        description: "Move workloads to the cloud",
        icon: "/images/header-footer/icon-sol-migration.svg",
        href: "/it-infrastructure",
      },
    ],
  },
  {
    heading: "Operate & protect",
    items: [
      {
        label: "Managed operations",
        description: "Ongoing support for live systems",
        icon: "/images/header-footer/icon-sol-managed.svg",
        href: "/managed-it-services",
      },
      {
        label: "Regulatory compliance",
        description: "Meet sector and data rules",
        icon: "/images/header-footer/icon-sol-compliance.svg",
        href: "/compliance-technology",
      },
      {
        label: "Secure digital operations",
        description: "Build security into daily work",
        icon: "/images/header-footer/icon-sol-security.svg",
        href: "/trust-center",
      },
    ],
  },
];

const INDUSTRIES_MEGA_COLUMNS: ServiceMegaColumn[] = [
  {
    heading: "Commercial",
    items: [
      {
        label: "Retail & e-commerce",
        description: "Stores, marketplaces and brands",
        icon: "/images/header-footer/icon-ind-retail.svg",
        href: "/e-commerce-development",
      },
      {
        label: "Financial services",
        description: "Banking, payments and fintech",
        icon: "/images/header-footer/icon-ind-finance.svg",
        href: "/financial-services-fintech",
      },
      {
        label: "Telecommunications",
        description: "Networks and operators",
        icon: "/images/header-footer/icon-ind-telecom.svg",
        href: "/telecommunication",
      },
    ],
  },
  {
    heading: "Services & institutions",
    items: [
      {
        label: "Healthcare",
        description: "Providers and patient services",
        icon: "/images/header-footer/icon-ind-healthcare.svg",
        href: "/healthcare-life-science",
      },
      {
        label: "Professional services",
        description: "Legal, accounting and advisory",
        icon: "/images/header-footer/icon-ind-professional.svg",
        href: "/professional-services",
      },
      {
        label: "Public sector",
        description: "Government and public bodies",
        icon: "/images/header-footer/icon-ind-public.svg",
        href: "/government-public-sector",
      },
    ],
  },
  {
    heading: "Operations",
    items: [
      {
        label: "Real estate",
        description: "Property and facilities",
        icon: "/images/header-footer/icon-ind-realestate.svg",
        href: "/industry-focused-digital-solutions-zoiko-web-services",
      },
      {
        label: "Transportation & logistics",
        description: "Fleets, freight and delivery",
        icon: "/images/header-footer/icon-ind-logistics.svg",
        href: "/travel-mobility",
      },
      {
        label: "Media & entertainment",
        description: "Publishing, video and events",
        icon: "/images/header-footer/icon-ind-media.svg",
        href: "/media-entertainment",
      },
    ],
  },
];

const WORK_MEGA_ITEMS: (ServiceMegaItem & { breakAfter?: string })[] = [
  {
    label: "Case studies",
    description: "The challenge, the approach and the result, project by project",
    breakAfter: "The challenge, the approach and the",
    icon: "/images/header-footer/icon-work-case-studies.svg",
    href: "/case-studies",
  },
  {
    label: "Portfolio",
    description: "A visual look at the sites, apps and brands we have delivered",
    breakAfter: "A visual look at the sites, apps and",
    icon: "/images/header-footer/icon-work-portfolio.svg",
    href: "/case-studies",
  },
  {
    label: "Client stories",
    description: "What working with us is like, in our clients’ own words",
    breakAfter: "What working with us is like, in our",
    icon: "/images/header-footer/icon-work-stories.svg",
    href: "/case-studies",
  },
];

const RESOURCES_MEGA_COLUMNS: ServiceMegaColumn[] = [
  {
    heading: "Knowledge hub",
    items: [
      {
        label: "Insights",
        description: "Articles and analysis from our team",
        icon: "/images/header-footer/icon-res-insights.svg",
        href: "/resources/blog",
      },
      {
        label: "Guides",
        description: "Practical, step-by-step reading",
        icon: "/images/header-footer/icon-res-guides.svg",
        href: "/white-paper",
      },
      {
        label: "FAQs",
        description: "Quick answers to common questions",
        icon: "/images/header-footer/icon-res-faqs.svg",
        href: "/resources/help-center",
      },
      {
        label: "Webinars",
        description: "Live and recorded sessions",
        icon: "/images/header-footer/icon-res-webinars.svg",
        href: "/Webinar-and-digital",
      },
    ],
  },
  {
    heading: "Customer resources",
    items: [
      {
        label: "Help Center",
        description: "Support articles and contact options",
        icon: "/images/header-footer/icon-res-help.svg",
        href: "/resources/help-center",
      },
      {
        label: "Documentation",
        description: "Technical and product reference",
        icon: "/images/header-footer/icon-work-case-studies.svg",
        href: "/resources/documentation",
      },
      {
        label: "Contact support",
        description: "Get help with a live service",
        icon: "/images/header-footer/icon-res-support.svg",
        href: "/support-portal",
      },
    ],
  },
];

const COMPANY_MEGA_COLUMNS: ServiceMegaColumn[] = [
  {
    heading: "About",
    items: [
      {
        label: "About us",
        description: "Who we are and what we do",
        icon: "/images/header-footer/icon-cmp-about.svg",
        href: "/about",
      },
      {
        label: "Leadership",
        description: "The people who run the business",
        icon: "/images/header-footer/icon-cmp-leadership.svg",
        href: "/leadership",
      },
      {
        label: "Global presence",
        description: "Where our teams are based",
        icon: "/images/header-footer/icon-cmp-global.svg",
        href: "/global-presence",
      },
    ],
  },
  {
    heading: "Connect",
    items: [
      {
        label: "Partners & ecosystem",
        description: "Who we work with, and how to join",
        icon: "/images/header-footer/icon-cmp-partners.svg",
        href: "/partner-ecosystem-for-digital-growth-zoiko-web-services",
      },
      {
        label: "Careers",
        description: "Open roles and life at Zoiko Digital",
        icon: "/images/header-footer/icon-cmp-careers.svg",
        href: "/carrers",
      },
      {
        label: "Contact us",
        description: "Reach the right team",
        icon: "/images/header-footer/icon-cmp-contact.svg",
        href: "/request-a-demo",
      },
    ],
  },
];

interface MainNavMenu {
  id: string;
  label: string;
  icon: string;
  href: string;
  hasDropdown?: boolean;
  items?: NavDropdownItem[];
  activePrefixes?: string[];
}

const ECOSYSTEM_LINKS: NavDropdownItem[] = [
  { label: "Zoiko Digital Home", href: "/" },
  {
    label: "Partners & Ecosystem",
    href: "/partner-ecosystem-for-digital-growth-zoiko-web-services",
  },
  { label: "Partners & Affiliations", href: "/partners-affiliations" },
];

const REGION_LINKS: NavDropdownItem[] = [
  { label: "Global / English", href: "/global-presence" },
  { label: "Global Presence", href: "/global-presence" },
];

const MAIN_NAV_MENUS: MainNavMenu[] = [
  {
    id: "services",
    label: "Services",
    icon: "/images/header-footer/icon-nav-services.svg",
    href: "/services-solutions",
    hasDropdown: true,
    activePrefixes: [
      "/services-solutions",
      "/web-app-development",
      "/mobile-app-development",
      "/saas-development",
      "/it-infrastructure",
      "/managed-it-services",
      "/branding-and-marketing",
      "/printing-signage",
      "/compliance-technology",
    ],
    items: [
      { label: "Services Overview", href: "/services-solutions" },
      { label: "Web Development", href: "/web-app-development" },
      { label: "Mobile App Development", href: "/mobile-app-development" },
      { label: "SaaS Development", href: "/saas-development" },
      { label: "IT Infrastructure & Cloud", href: "/it-infrastructure" },
      { label: "Managed IT Services", href: "/managed-it-services" },
      { label: "Branding & Marketing", href: "/branding-and-marketing" },
      { label: "Printing & Signage", href: "/printing-signage" },
      { label: "Compliance & RegTech", href: "/compliance-technology" },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    icon: "/images/header-footer/icon-nav-solutions.svg",
    href: "/services-solutions",
    hasDropdown: true,
    activePrefixes: [
      "/e-commerce-development",
      "/business-and-marketing",
      "/Infrastructure",
      "/trust-center",
      "/incident-response",
      "/vendor-risk",
    ],
    items: [
      { label: "Solutions Overview", href: "/services-solutions" },
      { label: "Digital Commerce", href: "/e-commerce-development" },
      { label: "Business & Marketing", href: "/business-and-marketing" },
      { label: "Enterprise SaaS", href: "/enterprise-saas" },
      { label: "Infrastructure", href: "/Infrastructure" },
      { label: "Trust & Security", href: "/trust-center" },
      { label: "Incident Response", href: "/incident-response" },
      { label: "Vendor Risk", href: "/vendor-risk" },
    ],
  },
  {
    id: "industries",
    label: "Industries",
    icon: "/images/header-footer/icon-nav-industries.svg",
    href: "/industry-focused-digital-solutions-zoiko-web-services",
    hasDropdown: true,
    activePrefixes: [
      "/industry-focused-digital-solutions-zoiko-web-services",
      "/telecommunication",
      "/financial-services-fintech",
      "/healthcare-life-science",
      "/government-public-sector",
      "/travel-mobility",
      "/media-entertainment",
      "/professional-services",
    ],
    items: [
      {
        label: "Industries Overview",
        href: "/industry-focused-digital-solutions-zoiko-web-services",
      },
      { label: "Telecommunications", href: "/telecommunication" },
      {
        label: "Financial Services & Fintech",
        href: "/financial-services-fintech",
      },
      { label: "Healthcare & Life Sciences", href: "/healthcare-life-science" },
      {
        label: "Government & Public Sector",
        href: "/government-public-sector",
      },
      { label: "Travel & Mobility", href: "/travel-mobility" },
      { label: "Media & Entertainment", href: "/media-entertainment" },
      { label: "Professional Services", href: "/professional-services" },
      { label: "SMEs & Enterprise SaaS", href: "/enterprise-saas" },
    ],
  },
  {
    id: "work",
    label: "Work",
    icon: "/images/header-footer/icon-nav-work.svg",
    href: "/case-studies",
    hasDropdown: true,
    activePrefixes: ["/case-studies", "/news-and-media"],
    items: [
      { label: "Case Studies", href: "/case-studies" },
      { label: "Web & App Development", href: "/web-app-development" },
      { label: "Printing & Signage", href: "/printing-signage" },
      { label: "News & Media", href: "/news-and-media" },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    icon: "/images/header-footer/icon-nav-resources.svg",
    href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
    hasDropdown: true,
    activePrefixes: [
      "/zoiko-web-knowledge-hub-articles-reports-webinars",
      "/white-paper",
      "/Webinar-and-digital",
      "/Technical-docs",
      "/resources",
    ],
    items: [
      {
        label: "Knowledge Hub",
        href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
      },
      { label: "Whitepapers & Reports", href: "/white-paper" },
      { label: "Webinars & Events", href: "/Webinar-and-digital" },
      { label: "Technical Docs & APIs", href: "/Technical-docs" },
      { label: "API Documentation", href: "/resources/apis" },
      { label: "Documentation", href: "/resources/documentation" },
      { label: "Blog & Insights", href: "/resources/blog" },
      { label: "Help Center", href: "/resources/help-center" },
      { label: "Service Levels", href: "/resources/service-levels" },
      { label: "Procurement", href: "/resources/procurement" },
    ],
  },
  {
    id: "company",
    label: "Company",
    icon: "/images/header-footer/icon-nav-company.svg",
    href: "/about",
    hasDropdown: true,
    activePrefixes: [
      "/about",
      "/leadership",
      "/global-presence",
      "/partner-ecosystem-for-digital-growth-zoiko-web-services",
      "/partners-affiliations",
      "/carrers",
      "/sustainability",
      "/investor-relations",
    ],
    items: [
      { label: "About Us", href: "/about" },
      { label: "Leadership", href: "/leadership" },
      { label: "Global Presence", href: "/global-presence" },
      {
        label: "Partners & Ecosystem",
        href: "/partner-ecosystem-for-digital-growth-zoiko-web-services",
      },
      { label: "Partners & Affiliations", href: "/partners-affiliations" },
      { label: "Careers", href: "/carrers" },
      { label: "Sustainability & ESG", href: "/sustainability" },
      { label: "Investor Relations", href: "/investor-relations" },
    ],
  },
  {
    id: "pricing",
    label: "Pricing",
    icon: "/images/header-footer/icon-nav-pricing.svg",
    href: "/pricing-packages",
    hasDropdown: false,
    activePrefixes: ["/pricing-packages"],
  },
];

export default function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openMobileSection, setOpenMobileSection] = useState<string | null>(
    null
  );

  const openMenuWithCancel = (menuId: string) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenMenu(menuId);
  };

  const scheduleCloseMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Close open dropdowns on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setIsMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isMenuActive = (menu: MainNavMenu) => {
    if (openMenu === menu.id) return true;
    if (
      menu.activePrefixes?.some(
        (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
      )
    ) {
      return true;
    }
    // Match Figma highlight on Services on the home page only
    return pathname === "/" && menu.id === "services";
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full bg-white font-sans"
    >
      {/* Top Utility Bar (Figma node 4384:2396, h=40px, #111A3A) */}
      <div className="hidden w-full bg-[#111A3A] text-[#E4EDF3] md:block">
        <div className="mx-auto flex h-[40px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-[24px]">
          {/* Left Utility Controls */}
          <div className="flex items-center gap-4 lg:gap-[24px]">
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "ecosystem" ? null : "ecosystem"
                  )
                }
                aria-expanded={openMenu === "ecosystem"}
                className="flex h-[40px] cursor-pointer items-center gap-[7px] whitespace-nowrap text-[13px] font-medium leading-[19.5px] text-[#E4EDF3] transition-colors hover:text-white"
              >
                <Image
                  src="/images/header-footer/icon-ecosystem.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-[16px] w-[16px] shrink-0"
                />
                <span>Zoiko Ecosystem</span>
                <Image
                  src="/images/header-footer/icon-chevron-light.svg"
                  alt=""
                  width={14}
                  height={14}
                  className={`h-[14px] w-[14px] shrink-0 transition-transform ${
                    openMenu === "ecosystem" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openMenu === "ecosystem" && (
                <div className="absolute left-0 top-full z-50 min-w-[220px] rounded-b-[12px] border border-[#E2E8F0] bg-white py-2 shadow-lg">
                  {ECOSYSTEM_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block px-4 py-2 text-[14px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7] hover:text-[#207373]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((prev) => (prev === "region" ? null : "region"))
                }
                aria-expanded={openMenu === "region"}
                className="flex h-[40px] cursor-pointer items-center gap-[7px] whitespace-nowrap text-[13px] font-medium leading-[19.5px] text-[#E4EDF3] transition-colors hover:text-white"
              >
                <Image
                  src="/images/header-footer/icon-globe.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-[16px] w-[16px] shrink-0"
                />
                <span>Global / English</span>
                <Image
                  src="/images/header-footer/icon-chevron-light.svg"
                  alt=""
                  width={14}
                  height={14}
                  className={`h-[14px] w-[14px] shrink-0 transition-transform ${
                    openMenu === "region" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openMenu === "region" && (
                <div className="absolute left-0 top-full z-50 min-w-[200px] rounded-b-[12px] border border-[#E2E8F0] bg-white py-2 shadow-lg">
                  {REGION_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block px-4 py-2 text-[14px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7] hover:text-[#207373]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Utility Links */}
          <div className="flex items-center gap-4 lg:gap-[24px]">
            <Link
              href="/resources/help-center"
              className="flex h-[40px] items-center gap-[7px] whitespace-nowrap text-[13px] font-medium leading-[19.5px] text-[#E4EDF3] transition-colors hover:text-white"
            >
              <Image
                src="/images/header-footer/icon-help.svg"
                alt=""
                width={16}
                height={16}
                className="h-[16px] w-[16px] shrink-0"
              />
              <span>Help Center</span>
            </Link>

            <Link
              href="/trust-center"
              className="flex h-[40px] items-center gap-[7px] whitespace-nowrap text-[13px] font-medium leading-[19.5px] text-[#E4EDF3] transition-colors hover:text-white"
            >
              <Image
                src="/images/header-footer/icon-status.svg"
                alt=""
                width={16}
                height={16}
                className="h-[16px] w-[16px] shrink-0"
              />
              <span>Service Status</span>
            </Link>

            <Link
              href="/sign-in"
              className="flex h-[40px] items-center gap-[7px] whitespace-nowrap text-[13px] font-medium leading-[19.5px] text-[#E4EDF3] transition-colors hover:text-white"
            >
              <Image
                src="/images/header-footer/icon-signin.svg"
                alt=""
                width={16}
                height={16}
                className="h-[16px] w-[16px] shrink-0"
              />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar (Figma node 4384:2435, h=76px, #FFFFFF, border-b #E2E8F0) */}
      <div
        className="relative z-50 w-full border-b border-[#E2E8F0] bg-white"
        onMouseLeave={() => {
          if (
            openMenu === "services" ||
            openMenu === "solutions" ||
            openMenu === "industries" ||
            openMenu === "work" ||
            openMenu === "resources" ||
            openMenu === "company"
          ) {
            scheduleCloseMenu();
          }
        }}
      >
        <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-[32px]">
          {/* Logo (147×49 matching Figma node 4384:2436) */}
          <Link
            href="/"
            className="flex shrink-0 items-center"
            onClick={() => setOpenMenu(null)}
          >
            <Image
              src="/images/ZoikoDigital_Logo-2048x737.png"
              alt="Zoiko Digital"
              width={147}
              height={49}
              priority
              className="h-[44px] w-auto sm:h-[49px]"
            />
          </Link>

          {/* Desktop Navigation (shown cleanly at xl+ so zero overlap on 110%–200% zoom) */}
          <nav
            aria-label="Main navigation"
            className="hidden h-full items-center gap-3 xl:flex min-[1360px]:gap-[24px] min-[1440px]:gap-[28px]"
          >
            {MAIN_NAV_MENUS.map((menu) => {
              const active = isMenuActive(menu);
              const isOpen = openMenu === menu.id;

              if (!menu.hasDropdown) {
                return (
                  <Link
                    key={menu.id}
                    href={menu.href}
                    onClick={() => setOpenMenu(null)}
                    className={`relative flex h-full items-center gap-[7px] whitespace-nowrap px-1 text-[15px] font-medium leading-[22.5px] transition-colors ${
                      active
                        ? "text-[#207373]"
                        : "text-[#111A3A] hover:text-[#207373]"
                    }`}
                  >
                    <Image
                      src={menu.icon}
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px] shrink-0"
                    />
                    <span>{menu.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#207373]"
                      />
                    )}
                  </Link>
                );
              }

              return (
                <div
                  key={menu.id}
                  className="relative h-full"
                  onMouseEnter={() => {
                    if (
                      menu.id === "services" ||
                      menu.id === "solutions" ||
                      menu.id === "industries" ||
                      menu.id === "work" ||
                      menu.id === "resources" ||
                      menu.id === "company"
                    ) {
                      openMenuWithCancel(menu.id);
                    }
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu((prev) => (prev === menu.id ? null : menu.id))
                    }
                    aria-expanded={isOpen}
                    className={`relative flex h-full cursor-pointer items-center gap-[7px] whitespace-nowrap px-1 text-[15px] font-medium leading-[22.5px] transition-colors ${
                      active
                        ? "text-[#207373]"
                        : "text-[#111A3A] hover:text-[#207373]"
                    }`}
                  >
                    <Image
                      src={menu.icon}
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px] shrink-0"
                    />
                    <span>{menu.label}</span>
                    <Image
                      src={
                        active
                          ? "/images/header-footer/icon-chevron-teal.svg"
                          : "/images/header-footer/icon-chevron-dark.svg"
                      }
                      alt=""
                      width={14}
                      height={14}
                      className={`h-[14px] w-[14px] shrink-0 transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#207373]"
                      />
                    )}
                  </button>

                  {isOpen &&
                    menu.id !== "services" &&
                    menu.id !== "solutions" &&
                    menu.id !== "industries" &&
                    menu.id !== "work" &&
                    menu.id !== "resources" &&
                    menu.id !== "company" &&
                    menu.items && (
                    <div className="absolute left-0 top-full z-50 min-w-[250px] rounded-b-[12px] border border-t-0 border-[#E2E8F0] bg-white py-2 shadow-[0_12px_32px_rgba(17,26,58,0.12)]">
                      {menu.items.map((item, idx) => (
                        <Link
                          key={`${menu.id}-${item.label}`}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className={`block px-4 py-2 text-[14px] leading-[20px] transition-colors hover:bg-[#F3F8F7] hover:text-[#207373] ${
                            idx === 0
                              ? "border-b border-[#E2E8F0]/70 font-semibold text-[#111A3A]"
                              : "font-normal text-[#334155]"
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Desktop CTA Button (Figma node 4384:2508: 209×44, r=12, #207373) */}
          <div className="hidden shrink-0 items-center xl:flex">
            <Link
              href="/request-a-demo"
              onClick={() => setOpenMenu(null)}
              className="inline-flex h-[44px] min-w-[209px] items-center justify-center whitespace-nowrap rounded-[12px] bg-[#207373] px-[20px] text-[15px] font-semibold leading-[22.5px] text-white transition-colors hover:bg-[#195c5c]"
            >
              Request a Consultation
            </Link>
          </div>

          {/* Tablet/Mobile Right Controls */}
          <div className="flex items-center gap-3 xl:hidden">
            <Link
              href="/request-a-demo"
              className="hidden h-[40px] items-center justify-center whitespace-nowrap rounded-[10px] bg-[#207373] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#195c5c] sm:inline-flex"
            >
              Request a Consultation
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open Menu"
              aria-expanded={isMobileOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Services Mega-Menu Panel (Figma node 4384:182: 1376×423.3) */}
        {openMenu === "services" && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[116px] z-40 hidden bg-[#111A3A]/50 xl:block"
              onClick={() => setOpenMenu(null)}
            />
            <div
              onMouseEnter={() => openMenuWithCancel("services")}
              onMouseLeave={scheduleCloseMenu}
              className="absolute left-1/2 top-full z-50 hidden w-[calc(100%-64px)] max-w-[1376px] -translate-x-1/2 overflow-hidden rounded-b-[16px] bg-white shadow-[0_24px_48px_rgba(17,26,58,0.28)] xl:flex"
            >
              {/* Left 4-column Services Directory (1086px at 1440w) */}
              <div className="min-w-0 flex-1 bg-white p-[24px]">
                {/* Mega-Menu Header */}
                <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-[22px]">
                  <div className="flex items-center gap-[14px]">
                    <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#207373]">
                      <Image
                        src="/images/header-footer/icon-svc-header.svg"
                        alt=""
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px]"
                      />
                    </div>
                    <div>
                      <p className="text-[20px] font-semibold leading-[26px] text-[#111A3A]">
                        Services
                      </p>
                      <p className="text-[15px] font-normal leading-[22.5px] text-[#52606F]">
                        Explore delivery capabilities.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/services-solutions"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex shrink-0 items-center gap-[8px] text-[15px] font-semibold leading-[22.5px] text-[#207373] transition-opacity hover:opacity-80"
                  >
                    <span>Services overview</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-teal.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px]"
                    />
                  </Link>
                </div>

                {/* 4 Columns of Service Items */}
                <div className="grid grid-cols-4 gap-x-[24px] pt-[24px]">
                  {SERVICES_MEGA_COLUMNS.map((col) => (
                    <div key={col.heading} className="min-w-0">
                      <p className="mb-[14px] text-[14px] font-semibold leading-[21px] text-[#207373]">
                        {col.heading}
                      </p>
                      <ul className="flex flex-col gap-[10px]">
                        {col.items.map((svc) => (
                          <li key={svc.label}>
                            <Link
                              href={svc.href}
                              onClick={() => setOpenMenu(null)}
                              className="group -mx-2 flex items-start gap-[12px] rounded-[10px] p-2 transition-colors hover:bg-[#F3F8F7]"
                            >
                              <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#E6F1F0] transition-colors group-hover:bg-[#d7ebe9]">
                                <Image
                                  src={svc.icon}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="h-[20px] w-[20px]"
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[15px] font-semibold leading-[20.2px] text-[#111A3A] group-hover:text-[#207373]">
                                  {svc.label}
                                </span>
                                <span className="mt-[2px] block text-[13px] font-normal leading-[18.2px] text-[#5B6877]">
                                  {svc.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Consultation Aside (Figma node 4384:396: w=290px, #111A3A) */}
              <aside className="flex w-[272px] shrink-0 flex-col bg-[#111A3A] min-[1400px]:w-[290px]">
                <div className="relative h-[256px] w-full shrink-0 overflow-hidden min-[1400px]:h-[273.3px]">
                  <Image
                    src="/images/header-footer/services-mega-aside.webp"
                    alt="Team collaborating on digital services"
                    width={580}
                    height={547}
                    sizes="290px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-5 p-[24px]">
                  <p className="text-[17px] font-semibold leading-[23.8px] text-white">
                    Discuss the capabilities your
                    <br />
                    project needs.
                  </p>
                  <Link
                    href="/request-a-demo"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-[12px] bg-white px-4 text-[15px] font-semibold leading-[22.5px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
                  >
                    <span>Request a Consultation</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-dark.svg"
                      alt=""
                      width={17}
                      height={17}
                      className="h-[17px] w-[17px]"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* Solutions Mega-Menu Panel (Figma node 4384:565: 1376×389.6) */}
        {openMenu === "solutions" && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[116px] z-40 hidden bg-[#111A3A]/50 xl:block"
              onClick={() => setOpenMenu(null)}
            />
            <div
              onMouseEnter={() => openMenuWithCancel("solutions")}
              onMouseLeave={scheduleCloseMenu}
              className="absolute left-1/2 top-full z-50 hidden w-[calc(100%-64px)] max-w-[1376px] -translate-x-1/2 overflow-hidden rounded-b-[16px] bg-white shadow-[0_24px_48px_rgba(17,26,58,0.28)] xl:flex"
            >
              {/* Left 3-column Solutions Directory (996px at 1440w) */}
              <div className="min-w-0 flex-1 bg-white p-[24px]">
                {/* Mega-Menu Header */}
                <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-[22px]">
                  <div className="flex items-center gap-[14px]">
                    <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#207373]">
                      <Image
                        src="/images/header-footer/icon-sol-header.svg"
                        alt=""
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px]"
                      />
                    </div>
                    <div>
                      <p className="text-[20px] font-semibold leading-[26px] text-[#111A3A]">
                        Solutions
                      </p>
                      <p className="text-[15px] font-normal leading-[22.5px] text-[#52606F]">
                        Find a solution by business outcome.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/services-solutions"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex shrink-0 items-center gap-[8px] text-[15px] font-semibold leading-[22.5px] text-[#207373] transition-opacity hover:opacity-80"
                  >
                    <span>Solutions overview</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-teal.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px]"
                    />
                  </Link>
                </div>

                {/* 3 Columns of Solution Items */}
                <div className="grid grid-cols-3 gap-x-[24px] pt-[24px]">
                  {SOLUTIONS_MEGA_COLUMNS.map((col) => (
                    <div key={col.heading} className="min-w-0">
                      <p className="mb-[14px] text-[14px] font-semibold leading-[21px] text-[#207373]">
                        {col.heading}
                      </p>
                      <ul className="flex flex-col gap-[10px]">
                        {col.items.map((sol) => (
                          <li key={sol.label}>
                            <Link
                              href={sol.href}
                              onClick={() => setOpenMenu(null)}
                              className="group -mx-2 flex items-start gap-[12px] rounded-[10px] p-2 transition-colors hover:bg-[#F3F8F7]"
                            >
                              <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#E6F1F0] transition-colors group-hover:bg-[#d7ebe9]">
                                <Image
                                  src={sol.icon}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="h-[20px] w-[20px]"
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[15px] font-semibold leading-[20.2px] text-[#111A3A] group-hover:text-[#207373]">
                                  {sol.label}
                                </span>
                                <span className="mt-[2px] block text-[13px] font-normal leading-[18.2px] text-[#5B6877]">
                                  {sol.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Consultation Aside (Figma node 4384:689: w=380px, #111A3A) */}
              <aside className="flex w-[340px] shrink-0 flex-col bg-[#111A3A] min-[1400px]:w-[380px]">
                <div className="relative h-[220px] w-full shrink-0 overflow-hidden min-[1400px]:h-[240px]">
                  <Image
                    src="/images/header-footer/solutions-mega-aside.webp"
                    alt="Team discussing business outcomes and solutions"
                    width={760}
                    height={480}
                    sizes="380px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-5 p-[24px]">
                  <p className="text-[17px] font-semibold leading-[23.8px] text-white">
                    Tell us the outcome you are working
                    <br />
                    toward.
                  </p>
                  <Link
                    href="/request-a-demo"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-[12px] bg-white px-4 text-[15px] font-semibold leading-[22.5px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
                  >
                    <span>Request a Consultation</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-dark.svg"
                      alt=""
                      width={17}
                      height={17}
                      className="h-[17px] w-[17px]"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* Industries Mega-Menu Panel (Figma node 4384:838: 1376×389.6) */}
        {openMenu === "industries" && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[116px] z-40 hidden bg-[#111A3A]/50 xl:block"
              onClick={() => setOpenMenu(null)}
            />
            <div
              onMouseEnter={() => openMenuWithCancel("industries")}
              onMouseLeave={scheduleCloseMenu}
              className="absolute left-1/2 top-full z-50 hidden w-[calc(100%-64px)] max-w-[1376px] -translate-x-1/2 overflow-hidden rounded-b-[20px] bg-white shadow-[0_24px_48px_rgba(17,26,58,0.28)] xl:flex"
            >
              {/* Left 3-column Industries Directory (996px at 1440w) */}
              <div className="min-w-0 flex-1 bg-white px-[24px] pb-[28px] pt-[26px]">
                {/* Mega-Menu Header */}
                <div className="flex items-center justify-between gap-[14px] border-b border-[#E2E8F0] px-[8px] pb-[20px]">
                  <div className="flex items-center gap-[14px]">
                    <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#207373]">
                      <Image
                        src="/images/header-footer/icon-ind-header.svg"
                        alt=""
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px]"
                      />
                    </div>
                    <div>
                      <p className="text-[20px] font-semibold leading-[26px] text-[#111A3A]">
                        Industries
                      </p>
                      <p className="mt-[1px] text-[15px] font-normal leading-[22.5px] text-[#52606F]">
                        Explore relevant sector capabilities.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/industry-focused-digital-solutions-zoiko-web-services"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] shrink-0 items-center gap-[8px] text-[15px] font-semibold leading-[22.5px] text-[#207373] transition-opacity hover:opacity-80"
                  >
                    <span>Industries overview</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-teal.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px]"
                    />
                  </Link>
                </div>

                {/* 3 Columns of Industry Items */}
                <div className="grid grid-cols-3 gap-x-[16px] pt-[22px]">
                  {INDUSTRIES_MEGA_COLUMNS.map((col) => (
                    <div key={col.heading} className="min-w-0">
                      <p className="px-[8px] pb-[8px] text-[14px] font-semibold leading-[21px] text-[#207373]">
                        {col.heading}
                      </p>
                      <ul className="flex flex-col gap-[4px]">
                        {col.items.map((ind) => (
                          <li key={ind.label}>
                            <Link
                              href={ind.href}
                              onClick={() => setOpenMenu(null)}
                              className="group flex items-start gap-[12px] rounded-[10px] px-[8px] py-[9px] transition-colors hover:bg-[#F3F8F7]"
                            >
                              <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#E6F1F0] transition-colors group-hover:bg-[#d7ebe9]">
                                <Image
                                  src={ind.icon}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="h-[20px] w-[20px]"
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[15px] font-semibold leading-[20.25px] text-[#111A3A] group-hover:text-[#207373]">
                                  {ind.label}
                                </span>
                                <span className="mt-[1px] block text-[13px] font-normal leading-[18.2px] text-[#5B6877]">
                                  {ind.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Consultation Aside (Figma node 4384:957: w=380px, #111A3A) */}
              <aside className="flex w-[340px] shrink-0 flex-col bg-[#111A3A] min-[1400px]:w-[380px]">
                <div className="relative h-[220px] w-full shrink-0 overflow-hidden min-[1400px]:h-[240px]">
                  <Image
                    src="/images/header-footer/industries-mega-aside.webp"
                    alt="Professionals walking outside modern commercial district buildings"
                    width={760}
                    height={480}
                    sizes="380px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-[14px] px-[24px] pb-[24px] pt-[20px]">
                  <p className="text-[17px] font-semibold leading-[23.8px] text-white">
                    Talk to us about the needs of your
                    <br />
                    sector.
                  </p>
                  <Link
                    href="/request-a-demo"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-[12px] bg-white px-[20px] text-[15px] font-semibold leading-[22.5px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
                  >
                    <span>Request a Consultation</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-dark.svg"
                      alt=""
                      width={17}
                      height={17}
                      className="h-[17px] w-[17px]"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* Work Mega-Menu Panel (Figma node 4384:1106: 1376×365.8) */}
        {openMenu === "work" && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[116px] z-40 hidden bg-[#111A3A]/50 xl:block"
              onClick={() => setOpenMenu(null)}
            />
            <div
              onMouseEnter={() => openMenuWithCancel("work")}
              onMouseLeave={scheduleCloseMenu}
              className="absolute left-1/2 top-full z-50 hidden w-[calc(100%-64px)] max-w-[1376px] -translate-x-1/2 overflow-hidden rounded-b-[20px] bg-white shadow-[0_24px_48px_rgba(17,26,58,0.28)] xl:flex"
            >
              {/* Left Evidence Cards Directory (936px at 1440w) */}
              <div className="flex min-w-0 flex-1 flex-col gap-[22px] bg-white px-[24px] pb-[28px] pt-[26px]">
                {/* Mega-Menu Header */}
                <div className="flex items-center justify-between gap-[14px] border-b border-[#E2E8F0] px-[8px] pb-[20px]">
                  <div className="flex items-center gap-[14px]">
                    <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#207373]">
                      <Image
                        src="/images/header-footer/icon-work-header.svg"
                        alt=""
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px]"
                      />
                    </div>
                    <div>
                      <p className="text-[20px] font-semibold leading-[26px] text-[#111A3A]">
                        Work
                      </p>
                      <p className="mt-[1px] text-[15px] font-normal leading-[22.5px] text-[#52606F]">
                        Evaluate delivery evidence.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/case-studies"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] shrink-0 items-center gap-[8px] text-[15px] font-semibold leading-[22.5px] text-[#207373] transition-opacity hover:opacity-80"
                  >
                    <span>Work overview</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-teal.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px]"
                    />
                  </Link>
                </div>

                {/* Evidence Cards Section */}
                <div>
                  <p className="px-[8px] pb-[8px] text-[14px] font-semibold leading-[21px] text-[#207373]">
                    Evidence
                  </p>
                  <div className="grid grid-cols-3 gap-[16px]">
                    {WORK_MEGA_ITEMS.map((item) => {
                      const secondLine = item.breakAfter
                        ? item.description
                            .slice(item.breakAfter.length)
                            .trimStart()
                        : "";
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="group flex h-full flex-col gap-[18px] rounded-[16px] bg-[#F1F8F7] p-[20px] transition-colors hover:bg-[#e6f1f0]"
                        >
                          <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#E6F1F0] transition-colors group-hover:bg-[#d7ebe9]">
                            <Image
                              src={item.icon}
                              alt=""
                              width={20}
                              height={20}
                              className="h-[20px] w-[20px]"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[15px] font-semibold leading-[20.25px] text-[#111A3A] group-hover:text-[#207373]">
                              {item.label}
                            </span>
                            <span className="mt-[1px] block text-[13px] font-normal leading-[18.2px] text-[#5B6877]">
                              {item.breakAfter ? (
                                <>
                                  {item.breakAfter}
                                  <br className="hidden min-[1400px]:inline" />{" "}
                                  {secondLine}
                                </>
                              ) : (
                                item.description
                              )}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Consultation Aside (Figma node 4384:1164: w=440px, #111A3A) */}
              <aside className="flex w-[380px] shrink-0 flex-col bg-[#111A3A] min-[1400px]:w-[440px]">
                <div className="relative h-[216px] w-full shrink-0 overflow-hidden min-[1400px]:h-[240px]">
                  <Image
                    src="/images/header-footer/work-mega-aside.webp"
                    alt="Team reviewing delivered digital project boards"
                    width={880}
                    height={480}
                    sizes="440px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-[14px] px-[24px] pb-[24px] pt-[20px]">
                  <p className="text-[17px] font-semibold leading-[23.8px] text-white">
                    Seen something close to what you need?
                  </p>
                  <Link
                    href="/request-a-demo"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-[12px] bg-white px-[20px] text-[15px] font-semibold leading-[22.5px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
                  >
                    <span>Request a Consultation</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-dark.svg"
                      alt=""
                      width={17}
                      height={17}
                      className="h-[17px] w-[17px]"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* Resources Mega-Menu Panel (Figma node 4384:1313: 1376×423.3) */}
        {openMenu === "resources" && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[116px] z-40 hidden bg-[#111A3A]/50 xl:block"
              onClick={() => setOpenMenu(null)}
            />
            <div
              onMouseEnter={() => openMenuWithCancel("resources")}
              onMouseLeave={scheduleCloseMenu}
              className="absolute left-1/2 top-full z-50 hidden w-[calc(100%-64px)] max-w-[1376px] -translate-x-1/2 overflow-hidden rounded-b-[20px] bg-white shadow-[0_24px_48px_rgba(17,26,58,0.28)] xl:flex"
            >
              {/* Left 2-column Resources Directory (976px at 1440w) */}
              <div className="flex min-w-0 flex-1 flex-col gap-[22px] bg-white px-[24px] pb-[28px] pt-[26px]">
                {/* Mega-Menu Header */}
                <div className="flex items-center justify-between gap-[14px] border-b border-[#E2E8F0] px-[8px] pb-[20px]">
                  <div className="flex items-center gap-[14px]">
                    <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#207373]">
                      <Image
                        src="/images/header-footer/icon-res-header.svg"
                        alt=""
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px]"
                      />
                    </div>
                    <div>
                      <p className="text-[20px] font-semibold leading-[26px] text-[#111A3A]">
                        Resources
                      </p>
                      <p className="mt-[1px] text-[15px] font-normal leading-[22.5px] text-[#52606F]">
                        Learn and evaluate.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/zoiko-web-knowledge-hub-articles-reports-webinars"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] shrink-0 items-center gap-[8px] text-[15px] font-semibold leading-[22.5px] text-[#207373] transition-opacity hover:opacity-80"
                  >
                    <span>Resources overview</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-teal.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px]"
                    />
                  </Link>
                </div>

                {/* 2 Columns of Resource Items */}
                <div className="grid grid-cols-2 gap-x-[16px]">
                  {RESOURCES_MEGA_COLUMNS.map((col) => (
                    <div key={col.heading} className="min-w-0">
                      <p className="px-[8px] pb-[8px] text-[14px] font-semibold leading-[21px] text-[#207373]">
                        {col.heading}
                      </p>
                      <ul className="flex flex-col gap-[4px]">
                        {col.items.map((res) => (
                          <li key={res.label}>
                            <Link
                              href={res.href}
                              onClick={() => setOpenMenu(null)}
                              className="group flex items-start gap-[12px] rounded-[10px] px-[8px] py-[9px] transition-colors hover:bg-[#F3F8F7]"
                            >
                              <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#E6F1F0] transition-colors group-hover:bg-[#d7ebe9]">
                                <Image
                                  src={res.icon}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="h-[20px] w-[20px]"
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[15px] font-semibold leading-[20.25px] text-[#111A3A] group-hover:text-[#207373]">
                                  {res.label}
                                </span>
                                <span className="mt-[1px] block text-[13px] font-normal leading-[18.2px] text-[#5B6877]">
                                  {res.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Consultation Aside (Figma node 4384:1408: w=400px, #111A3A) */}
              <aside className="flex w-[360px] shrink-0 flex-col bg-[#111A3A] min-[1400px]:w-[400px]">
                <div className="relative h-[246px] w-full shrink-0 overflow-hidden min-[1400px]:h-[273.3px]">
                  <Image
                    src="/images/header-footer/resources-mega-aside.webp"
                    alt="Designers reviewing product wireframes and documentation"
                    width={800}
                    height={547}
                    sizes="400px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-[14px] px-[24px] pb-[24px] pt-[20px]">
                  <p className="text-[17px] font-semibold leading-[23.8px] text-white">
                    Have a question our resources do not
                    <br />
                    answer?
                  </p>
                  <Link
                    href="/request-a-demo"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-[12px] bg-white px-[20px] text-[15px] font-semibold leading-[22.5px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
                  >
                    <span>Request a Consultation</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-dark.svg"
                      alt=""
                      width={17}
                      height={17}
                      className="h-[17px] w-[17px]"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* Company Mega-Menu Panel (Figma node 4384:1557: 1376×360.4) */}
        {openMenu === "company" && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[116px] z-40 hidden bg-[#111A3A]/50 xl:block"
              onClick={() => setOpenMenu(null)}
            />
            <div
              onMouseEnter={() => openMenuWithCancel("company")}
              onMouseLeave={scheduleCloseMenu}
              className="absolute left-1/2 top-full z-50 hidden w-[calc(100%-64px)] max-w-[1376px] -translate-x-1/2 overflow-hidden rounded-b-[20px] bg-white shadow-[0_24px_48px_rgba(17,26,58,0.28)] xl:flex"
            >
              {/* Left 2-column Company Directory (976px at 1440w) */}
              <div className="flex min-w-0 flex-1 flex-col gap-[22px] bg-white px-[24px] pb-[28px] pt-[26px]">
                {/* Mega-Menu Header */}
                <div className="flex items-center justify-between gap-[14px] border-b border-[#E2E8F0] px-[8px] pb-[20px]">
                  <div className="flex items-center gap-[14px]">
                    <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#207373]">
                      <Image
                        src="/images/header-footer/icon-cmp-header.svg"
                        alt=""
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px]"
                      />
                    </div>
                    <div>
                      <p className="text-[20px] font-semibold leading-[26px] text-[#111A3A]">
                        Company
                      </p>
                      <p className="mt-[1px] text-[15px] font-normal leading-[22.5px] text-[#52606F]">
                        Understand Zoiko Digital.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/about"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] shrink-0 items-center gap-[8px] text-[15px] font-semibold leading-[22.5px] text-[#207373] transition-opacity hover:opacity-80"
                  >
                    <span>Company overview</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-teal.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="h-[18px] w-[18px]"
                    />
                  </Link>
                </div>

                {/* 2 Columns of Company Items */}
                <div className="grid grid-cols-2 gap-x-[16px]">
                  {COMPANY_MEGA_COLUMNS.map((col) => (
                    <div key={col.heading} className="min-w-0">
                      <p className="px-[8px] pb-[8px] text-[14px] font-semibold leading-[21px] text-[#207373]">
                        {col.heading}
                      </p>
                      <ul className="flex flex-col gap-[4px]">
                        {col.items.map((item) => (
                          <li key={item.label}>
                            <Link
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="group flex items-start gap-[12px] rounded-[10px] px-[8px] py-[9px] transition-colors hover:bg-[#F3F8F7]"
                            >
                              <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#E6F1F0] transition-colors group-hover:bg-[#d7ebe9]">
                                <Image
                                  src={item.icon}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="h-[20px] w-[20px]"
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[15px] font-semibold leading-[20.25px] text-[#111A3A] group-hover:text-[#207373]">
                                  {item.label}
                                </span>
                                <span className="mt-[1px] block text-[13px] font-normal leading-[18.2px] text-[#5B6877]">
                                  {item.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Consultation Aside (Figma node 4384:1642: w=400px, #111A3A) */}
              <aside className="flex w-[360px] shrink-0 flex-col bg-[#111A3A] min-[1400px]:w-[400px]">
                <div className="relative h-[216px] w-full shrink-0 overflow-hidden min-[1400px]:h-[240px]">
                  <Image
                    src="/images/header-footer/company-mega-aside.webp"
                    alt="Zoiko Digital team collaborating in the office"
                    width={800}
                    height={480}
                    sizes="400px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-[14px] px-[24px] pb-[24px] pt-[20px]">
                  <p className="text-[17px] font-semibold leading-[23.8px] text-white">
                    Get to know the team behind the work.
                  </p>
                  <Link
                    href="/request-a-demo"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex h-[44px] w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-[12px] bg-white px-[20px] text-[15px] font-semibold leading-[22.5px] text-[#111A3A] transition-colors hover:bg-[#F3F8F7]"
                  >
                    <span>Request a Consultation</span>
                    <Image
                      src="/images/header-footer/icon-svc-arrow-dark.svg"
                      alt=""
                      width={17}
                      height={17}
                      className="h-[17px] w-[17px]"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>

      {/* Tablet / Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsMobileOpen(false)}
          />

          <div className="relative flex h-full w-[88%] max-w-[360px] flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <Link href="/" onClick={() => setIsMobileOpen(false)}>
                <Image
                  src="/images/ZoikoDigital_Logo-2048x737.png"
                  alt="Zoiko Digital"
                  width={140}
                  height={46}
                  className="h-[40px] w-auto"
                />
              </Link>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                aria-label="Close Menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#207373] text-white"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {MAIN_NAV_MENUS.map((menu) => {
                if (!menu.hasDropdown || !menu.items) {
                  return (
                    <Link
                      key={menu.id}
                      href={menu.href}
                      onClick={() => setIsMobileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-2 py-3 text-[15px] font-medium text-[#111A3A] hover:bg-[#F3F8F7] hover:text-[#207373]"
                    >
                      <Image
                        src={menu.icon}
                        alt=""
                        width={18}
                        height={18}
                        className="h-[18px] w-[18px] shrink-0"
                      />
                      <span>{menu.label}</span>
                    </Link>
                  );
                }

                const isExpanded = openMobileSection === menu.id;
                return (
                  <div
                    key={menu.id}
                    className="border-b border-[#E2E8F0]/70 py-1"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMobileSection((prev) =>
                          prev === menu.id ? null : menu.id
                        )
                      }
                      aria-expanded={isExpanded}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#111A3A] hover:bg-[#F3F8F7]"
                    >
                      <span className="flex items-center gap-3">
                        <Image
                          src={menu.icon}
                          alt=""
                          width={18}
                          height={18}
                          className="h-[18px] w-[18px] shrink-0"
                        />
                        <span>{menu.label}</span>
                      </span>
                      <Image
                        src="/images/header-footer/icon-chevron-dark.svg"
                        alt=""
                        width={14}
                        height={14}
                        className={`h-[14px] w-[14px] transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isExpanded && menu.id === "services" && (
                      <div className="mb-2 ml-4 flex flex-col gap-3 border-l border-[#E2E8F0] pl-3">
                        <Link
                          href="/services-solutions"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#207373]"
                        >
                          <span>Services overview</span>
                          <Image
                            src="/images/header-footer/icon-svc-arrow-teal.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="h-[14px] w-[14px]"
                          />
                        </Link>
                        {SERVICES_MEGA_COLUMNS.map((col) => (
                          <div key={col.heading}>
                            <p className="mb-1 text-[12px] font-semibold text-[#207373]">
                              {col.heading}
                            </p>
                            <div className="flex flex-col gap-1">
                              {col.items.map((svc) => (
                                <Link
                                  key={svc.label}
                                  href={svc.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="py-1 text-[13.5px] text-[#334155] hover:text-[#207373]"
                                >
                                  {svc.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isExpanded && menu.id === "solutions" && (
                      <div className="mb-2 ml-4 flex flex-col gap-3 border-l border-[#E2E8F0] pl-3">
                        <Link
                          href="/services-solutions"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#207373]"
                        >
                          <span>Solutions overview</span>
                          <Image
                            src="/images/header-footer/icon-svc-arrow-teal.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="h-[14px] w-[14px]"
                          />
                        </Link>
                        {SOLUTIONS_MEGA_COLUMNS.map((col) => (
                          <div key={col.heading}>
                            <p className="mb-1 text-[12px] font-semibold text-[#207373]">
                              {col.heading}
                            </p>
                            <div className="flex flex-col gap-1">
                              {col.items.map((sol) => (
                                <Link
                                  key={sol.label}
                                  href={sol.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="py-1 text-[13.5px] text-[#334155] hover:text-[#207373]"
                                >
                                  {sol.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isExpanded && menu.id === "industries" && (
                      <div className="mb-2 ml-4 flex flex-col gap-3 border-l border-[#E2E8F0] pl-3">
                        <Link
                          href="/industry-focused-digital-solutions-zoiko-web-services"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#207373]"
                        >
                          <span>Industries overview</span>
                          <Image
                            src="/images/header-footer/icon-svc-arrow-teal.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="h-[14px] w-[14px]"
                          />
                        </Link>
                        {INDUSTRIES_MEGA_COLUMNS.map((col) => (
                          <div key={col.heading}>
                            <p className="mb-1 text-[12px] font-semibold text-[#207373]">
                              {col.heading}
                            </p>
                            <div className="flex flex-col gap-1">
                              {col.items.map((ind) => (
                                <Link
                                  key={ind.label}
                                  href={ind.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="py-1 text-[13.5px] text-[#334155] hover:text-[#207373]"
                                >
                                  {ind.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isExpanded && menu.id === "work" && (
                      <div className="mb-2 ml-4 flex flex-col gap-3 border-l border-[#E2E8F0] pl-3">
                        <Link
                          href="/case-studies"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#207373]"
                        >
                          <span>Work overview</span>
                          <Image
                            src="/images/header-footer/icon-svc-arrow-teal.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="h-[14px] w-[14px]"
                          />
                        </Link>
                        <div>
                          <p className="mb-1 text-[12px] font-semibold text-[#207373]">
                            Evidence
                          </p>
                          <div className="flex flex-col gap-1">
                            {WORK_MEGA_ITEMS.map((item) => (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                className="py-1 text-[13.5px] text-[#334155] hover:text-[#207373]"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {isExpanded && menu.id === "resources" && (
                      <div className="mb-2 ml-4 flex flex-col gap-3 border-l border-[#E2E8F0] pl-3">
                        <Link
                          href="/zoiko-web-knowledge-hub-articles-reports-webinars"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#207373]"
                        >
                          <span>Resources overview</span>
                          <Image
                            src="/images/header-footer/icon-svc-arrow-teal.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="h-[14px] w-[14px]"
                          />
                        </Link>
                        {RESOURCES_MEGA_COLUMNS.map((col) => (
                          <div key={col.heading}>
                            <p className="mb-1 text-[12px] font-semibold text-[#207373]">
                              {col.heading}
                            </p>
                            <div className="flex flex-col gap-1">
                              {col.items.map((res) => (
                                <Link
                                  key={res.label}
                                  href={res.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="py-1 text-[13.5px] text-[#334155] hover:text-[#207373]"
                                >
                                  {res.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isExpanded && menu.id === "company" && (
                      <div className="mb-2 ml-4 flex flex-col gap-3 border-l border-[#E2E8F0] pl-3">
                        <Link
                          href="/about"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#207373]"
                        >
                          <span>Company overview</span>
                          <Image
                            src="/images/header-footer/icon-svc-arrow-teal.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="h-[14px] w-[14px]"
                          />
                        </Link>
                        {COMPANY_MEGA_COLUMNS.map((col) => (
                          <div key={col.heading}>
                            <p className="mb-1 text-[12px] font-semibold text-[#207373]">
                              {col.heading}
                            </p>
                            <div className="flex flex-col gap-1">
                              {col.items.map((item) => (
                                <Link
                                  key={item.label}
                                  href={item.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="py-1 text-[13.5px] text-[#334155] hover:text-[#207373]"
                                >
                                  {item.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isExpanded &&
                      menu.id !== "services" &&
                      menu.id !== "solutions" &&
                      menu.id !== "industries" &&
                      menu.id !== "work" &&
                      menu.id !== "resources" &&
                      menu.id !== "company" && (
                      <div className="mb-2 ml-8 flex flex-col gap-1 border-l border-[#E2E8F0] pl-3">
                        {menu.items.map((item) => (
                          <Link
                            key={`${menu.id}-${item.label}`}
                            href={item.href}
                            onClick={() => setIsMobileOpen(false)}
                            className="py-1.5 text-[14px] text-[#334155] hover:text-[#207373]"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Mobile Utility Links */}
            <div className="mt-6 flex flex-col gap-2 rounded-xl bg-[#111A3A] p-4 text-[#E4EDF3]">
              <Link
                href="/resources/help-center"
                onClick={() => setIsMobileOpen(false)}
                className="flex items-center gap-2.5 py-1 text-[13px] font-medium hover:text-white"
              >
                <Image
                  src="/images/header-footer/icon-help.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-[16px] w-[16px]"
                />
                <span>Help Center</span>
              </Link>
              <Link
                href="/trust-center"
                onClick={() => setIsMobileOpen(false)}
                className="flex items-center gap-2.5 py-1 text-[13px] font-medium hover:text-white"
              >
                <Image
                  src="/images/header-footer/icon-status.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-[16px] w-[16px]"
                />
                <span>Service Status</span>
              </Link>
              <Link
                href="/sign-in"
                onClick={() => setIsMobileOpen(false)}
                className="flex items-center gap-2.5 py-1 text-[13px] font-medium hover:text-white"
              >
                <Image
                  src="/images/header-footer/icon-signin.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-[16px] w-[16px]"
                />
                <span>Sign In</span>
              </Link>
            </div>

            <Link
              href="/request-a-demo"
              onClick={() => setIsMobileOpen(false)}
              className="mt-5 inline-flex h-[44px] w-full items-center justify-center rounded-[12px] bg-[#207373] px-5 text-[15px] font-semibold text-white hover:bg-[#195c5c]"
            >
              Request a Consultation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
