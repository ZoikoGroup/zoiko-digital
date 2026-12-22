export interface IndustrySummaryCard {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface IndustrySectorDetail {
  id: string;
  badge: string;
  heading: string;
  intro: string;
  challenge: string;
  useCases: string[];
  image: string;
  imageAlt: string;
  serviceFit: string[];
  discussLabel: string;
  inquiryIndustryValue: string;
}

export interface DeliveryStepItem {
  number: string;
  title: string;
  description: string;
}

export interface ExploreResourceCard {
  eyebrow: string;
  title: string;
  description: string;
  linkLabel: string;
  href: string;
}

export interface IndustryFaqItem {
  question: string;
  answer: string;
}

export const INDUSTRY_DIRECTORY: IndustrySummaryCard[] = [
  {
    id: "telecommunications",
    title: "Telecommunications",
    description: "Connect customer experience, operations and infrastructure.",
    icon: "/images/industry/icon-sector-telecommunications.svg",
  },
  {
    id: "fintech",
    title: "Financial Services & Fintech",
    description: "Design transaction and onboarding journeys with controls.",
    icon: "/images/industry/icon-sector-fintech.svg",
  },
  {
    id: "healthcare",
    title: "Healthcare & Life Sciences",
    description: "Plan accessible patient and care-team workflows.",
    icon: "/images/industry/icon-sector-healthcare.svg",
  },
  {
    id: "government",
    title: "Government & Public Sector",
    description: "Improve citizen access and administrative processes.",
    icon: "/images/industry/icon-sector-government.svg",
  },
  {
    id: "retail",
    title: "Retail & Consumer Brands",
    description: "Connect commerce, brand and repeat-purchase journeys.",
    icon: "/images/industry/icon-sector-retail.svg",
  },
  {
    id: "travel-mobility",
    title: "Travel & Mobility",
    description: "Simplify booking and operator workflows.",
    icon: "/images/industry/icon-sector-mobility.svg",
  },
  {
    id: "media",
    title: "Media & Entertainment",
    description: "Plan content delivery and audience experiences.",
    icon: "/images/industry/icon-sector-media.svg",
  },
  {
    id: "saas",
    title: "SMEs & Enterprise SaaS",
    description: "Build and evolve digital products and operations.",
    icon: "/images/industry/icon-sector-saas.svg",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity & Data Privacy",
    description: "Assess cross-industry security and privacy needs.",
    icon: "/images/industry/icon-sector-cybersecurity.svg",
  },
];

export const INDUSTRY_SECTORS: IndustrySectorDetail[] = [
  {
    id: "telecommunications",
    badge: "Telecommunications",
    heading: "Modernize telecom platforms with continuity in mind",
    intro:
      "Evaluate digital customer journeys, infrastructure and operational workflows without losing sight of service reliability.",
    challenge: "Legacy systems and fragmented self-service.",
    useCases: [
      "Subscriber onboarding and self-care",
      "OSS/BSS integration planning",
      "Service operations dashboards",
      "Cloud migration and interoperability",
      "IoT and edge requirements assessment",
    ],
    image: "/images/industry/sector-telecommunications.jpg",
    imageAlt: "Telecom engineer overseeing service continuity",
    serviceFit: ["Web & app", "Cloud", "Automation", "Compliance advisory"],
    discussLabel: "Discuss telecom solutions",
    inquiryIndustryValue: "Telecommunications",
  },
  {
    id: "fintech",
    badge: "Financial Services & Fintech",
    heading: "Build digital finance journeys with control and trust",
    intro:
      "Align customer experience, integration and risk controls around the transaction lifecycle.",
    challenge: "Disconnected onboarding, payment and audit workflows.",
    useCases: [
      "Digital onboarding",
      "Payment and remittance integrations",
      "Transaction-review workflows",
      "Audit evidence and reporting",
      "Resilient customer portals",
    ],
    image: "/images/industry/sector-fintech.jpg",
    imageAlt: "Fintech onboarding and transaction review",
    serviceFit: ["App development", "Cloud", "RegTech", "Managed security"],
    discussLabel: "Discuss fintech solutions",
    inquiryIndustryValue: "Financial Services & Fintech",
  },
  {
    id: "healthcare",
    badge: "Healthcare & Life Sciences",
    heading: "Design healthcare platforms around patient access and privacy",
    intro:
      "Explore digital workflows that help care teams and patients coordinate with appropriate information safeguards.",
    challenge: "Fragmented access, consent and records workflows.",
    useCases: [
      "Appointment and patient portals",
      "Telehealth workflow design",
      "Staff access management",
      "Consent and secure data exchange",
      "Reporting and evidence planning",
    ],
    image: "/images/industry/sector-healthcare.jpg",
    imageAlt: "Clinician helping a patient access a digital portal",
    serviceFit: ["Web & app", "Cloud", "Security", "Compliance"],
    discussLabel: "Discuss healthcare solutions",
    inquiryIndustryValue: "Healthcare & Life Sciences",
  },
  {
    id: "government",
    badge: "Government & Public Sector",
    heading: "Make public services easier to access and administer",
    intro:
      "Explore digital citizen journeys, governance and interoperable service delivery.",
    challenge: "Paper-based workflows, accessibility and procurement constraints.",
    useCases: [
      "Citizen service portals",
      "Forms and case-routing",
      "Identity integration",
      "Accessible information delivery",
      "Governance reporting",
    ],
    image: "/images/industry/sector-government.jpg",
    imageAlt: "Resident using an accessible digital public service",
    serviceFit: ["Web & app", "Cloud", "Design", "Compliance"],
    discussLabel: "Discuss public-sector solutions",
    inquiryIndustryValue: "Government & Public Sector",
  },
  {
    id: "retail",
    badge: "Retail & Consumer Brands",
    heading: "Connect retail experiences from discovery to repeat purchase",
    intro:
      "Plan commerce, customer communication and brand touchpoints together.",
    challenge:
      "Disconnected channels, ordering friction and inconsistent experience.",
    useCases: [
      "Online storefronts and checkout",
      "Order and fulfillment integrations",
      "Loyalty journeys",
      "Campaign landing pages",
      "Analytics and customer experience",
    ],
    image: "/images/industry/sector-retail.jpg",
    imageAlt: "Online order pickup in a modern retail store",
    serviceFit: [
      "Web & app",
      "Branding",
      "Digital marketing",
      "Cloud",
      "Printing/signage",
    ],
    discussLabel: "Discuss retail solutions",
    inquiryIndustryValue: "Retail & Consumer Brands",
  },
  {
    id: "travel-mobility",
    badge: "Travel & Mobility",
    heading: "Simplify travel and mobility journeys across touchpoints",
    intro:
      "Explore digital services for booking, availability and customer support.",
    challenge: "Inconsistent trip data, booking friction and partner systems.",
    useCases: [
      "Booking and reservation journeys",
      "Operator portals",
      "Ticketing or payment integrations",
      "Status notifications",
      "Operational reporting",
    ],
    image: "/images/industry/sector-mobility.jpg",
    imageAlt: "Traveler checking a digital boarding pass at a rail terminal",
    serviceFit: ["Web & app", "Cloud", "Integration", "Design"],
    discussLabel: "Discuss mobility solutions",
    inquiryIndustryValue: "Travel & Mobility",
  },
  {
    id: "media",
    badge: "Media & Entertainment",
    heading: "Build digital experiences that keep audiences engaged",
    intro:
      "Explore content discovery, distribution and monetization flows with a focus on user experience.",
    challenge:
      "Fragmented audience journeys and inconsistent content operations.",
    useCases: [
      "Content platforms",
      "Subscription and account flows",
      "Media workflow automation",
      "Community experiences",
      "Audience analytics",
    ],
    image: "/images/industry/sector-media.jpg",
    imageAlt: "Media producer managing a streaming release",
    serviceFit: ["Web & app", "Cloud", "Creative", "Growth marketing"],
    discussLabel: "Discuss media solutions",
    inquiryIndustryValue: "Media & Entertainment",
  },
  {
    id: "saas",
    badge: "SMEs & Enterprise SaaS",
    heading: "Grow digital products and operations at the right pace",
    intro:
      "Explore staged product development, automation and cloud foundations for smaller businesses and enterprise SaaS teams.",
    challenge: "Balancing time-to-market, maintainability and operational scale.",
    useCases: [
      "MVP discovery",
      "SaaS platform engineering",
      "Workflow automation",
      "Onboarding and billing integrations",
      "Platform migration and optimization",
    ],
    image: "/images/industry/sector-saas.jpg",
    imageAlt: "Small SaaS team planning a staged product rollout",
    serviceFit: ["App development", "Cloud", "Custom software", "Design"],
    discussLabel: "Discuss SaaS solutions",
    inquiryIndustryValue: "SMEs & Enterprise SaaS",
  },
  {
    id: "cybersecurity",
    badge: "Cybersecurity & Data Privacy · Cross-industry",
    heading: "Plan security and privacy across your digital ecosystem",
    intro:
      "Explore security architecture, privacy requirements and governance as cross-industry needs.",
    challenge: "Unmanaged access, data flow and evidence gaps.",
    useCases: [
      "Identity and access planning",
      "Cloud security assessment",
      "Vulnerability management workflow",
      "Privacy controls and data mapping",
      "Incident readiness and evidence reporting",
    ],
    image: "/images/industry/sector-cybersecurity.jpg",
    imageAlt: "Security and privacy specialists reviewing access governance",
    serviceFit: ["Managed IT/security", "Cloud", "Compliance", "RegTech"],
    discussLabel: "Discuss security solutions",
    inquiryIndustryValue: "Cybersecurity & Data Privacy",
  },
];

export const DELIVERY_STEPS: DeliveryStepItem[] = [
  {
    number: "1.",
    title: "Discover priorities",
    description: "Clarify objectives, current systems and constraints.",
  },
  {
    number: "2.",
    title: "Define scope",
    description: "Agree a proposed scope, approach and success measures.",
  },
  {
    number: "3.",
    title: "Design and build",
    description: "Deliver in stages with review points along the way.",
  },
  {
    number: "4.",
    title: "Validate outcomes",
    description:
      "Test against the agreed requirements and acceptance criteria.",
  },
  {
    number: "5.",
    title: "Plan handover and ongoing support",
    description: "Agree handover, documentation and continued support.",
  },
];

export const EXPLORE_RESOURCES: ExploreResourceCard[] = [
  {
    eyebrow: "Knowledge Hub",
    title: "Articles, reports & webinars",
    description:
      "Browse perspectives on digital delivery, cloud, security and sector workflows.",
    linkLabel: "Visit the Knowledge Hub",
    href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
  },
  {
    eyebrow: "Services",
    title: "Compare service offerings",
    description:
      "See the full range of digital, cloud, software and advisory services.",
    linkLabel: "Explore services & solutions",
    href: "/services-solutions",
  },
  {
    eyebrow: "Pricing",
    title: "Explore pricing & packages",
    description:
      "Understand how engagements are structured. Pricing depends on scope and requirements.",
    linkLabel: "View pricing & packages",
    href: "/pricing-packages",
  },
];

export const INDUSTRY_FAQS: IndustryFaqItem[] = [
  {
    question: "What industry-focused services can I explore?",
    answer:
      "The industry directory covers telecom, finance, healthcare, government, retail, mobility, media, SaaS and cross-industry security needs. Select a sector to explore relevant digital service approaches.",
  },
  {
    question: "Can a solution be tailored to our organization?",
    answer:
      "Share your objectives, current systems and constraints during discovery. The team can assess fit and define a proposed scope before you commit to a project.",
  },
  {
    question: "Can Zoiko Digital work with our existing systems?",
    answer:
      "Integration feasibility depends on your architecture, interfaces, access and security requirements. Discuss these during discovery so they can be assessed.",
  },
  {
    question: "How are compliance requirements addressed?",
    answer:
      "Identify applicable requirements, data locations and control responsibilities during discovery. Any compliance claims or scope must be supported by current evidence and the agreed delivery terms.",
  },
  {
    question: "How much will a project cost?",
    answer:
      "Pricing depends on the scope, complexity and delivery requirements. Explore pricing and packages or discuss your project to assess the appropriate approach.",
  },
  {
    question: "How do I request a demo?",
    answer:
      "Choose Request a demo and share your industry and interests. The follow-up process depends on availability and your request.",
  },
  {
    question: "Where can existing customers get help?",
    answer:
      "Visit Help & Support for the appropriate customer assistance pathway.",
  },
];

export const SERVICE_INTEREST_OPTIONS = [
  "Web & App Development",
  "IT Infrastructure & Cloud",
  "Branding & Digital Marketing",
  "Printing & Signage",
  "Compliance & Regulatory Technology",
  "Managed IT & Cybersecurity",
  "Workflow Automation",
  "Multiple / Not sure yet",
];

export const BUDGET_OPTIONS = [
  "Prefer not to say",
  "Under $25,000",
  "$25,000 - $75,000",
  "$75,000 - $150,000",
  "$150,000+",
];
