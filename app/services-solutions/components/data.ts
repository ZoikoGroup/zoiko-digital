export interface DirectoryCardItem {
  id: string;
  anchorId: string;
  title: string;
  description: string;
  icon: string;
  extraLinkLabel?: string;
  extraAnchorId?: string;
}

export interface PathwayCardItem {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  bullets: string[];
  pills: { label: string; anchorId: string }[];
  note: string;
}

export interface ServiceSectionItem {
  id: string;
  badgeLabel: string;
  badgeIcon: string;
  title: string;
  subtitle: string;
  buyerNeed: string;
  workstreams: { title: string; description: string }[];
  outputs: string;
  ctaLabel: string;
  inquiryServiceValue: string;
  relatedItems: { label: string; anchorId?: string; href?: string; suffix?: string }[];
  whatToBring: string;
  scopeBoundaries: string;
  image: string;
  imageAlt: string;
  imageCaption?: string;
  tintedBackground: boolean;
  includeWebMobileSpotlight?: boolean;
}

export interface DecisionRowItem {
  objective: string;
  sectionLabel: string;
  anchorId: string;
  whatToBring: string;
}

export interface ScaleCardItem {
  eyebrow: string;
  title: string;
  description: string;
  actions: { label: string; href?: string; anchorId?: string }[];
  note?: string;
}

export interface HowWeWorkStep {
  number: string;
  title: string;
  description: string;
}

export interface ResourceLinkCard {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SERVICE_DIRECTORY_CARDS: DirectoryCardItem[] = [
  {
    id: "cloud",
    anchorId: "cloud-infrastructure",
    title: "Cloud & Infrastructure",
    description: "Plan reliable infrastructure, migration and managed operations.",
    icon: "/images/services-solutions/icon-dir-cloud.svg",
  },
  {
    id: "transformation",
    anchorId: "digital-transformation",
    title: "Digital Transformation",
    description: "Improve workflows, automate tasks and connect business systems.",
    icon: "/images/services-solutions/icon-dir-transformation.svg",
  },
  {
    id: "compliance",
    anchorId: "compliance-regtech",
    title: "Compliance & RegTech",
    description: "Explore governance workflows, controls and evidence management.",
    icon: "/images/services-solutions/icon-dir-compliance.svg",
  },
  {
    id: "marketing",
    anchorId: "marketing-design",
    title: "Digital Marketing & Design",
    description: "Plan brand, customer experience and performance measurement.",
    icon: "/images/services-solutions/icon-dir-marketing.svg",
  },
  {
    id: "printing",
    anchorId: "printing-signage",
    title: "Printing & Signage",
    description: "Create physical brand materials around production requirements.",
    icon: "/images/services-solutions/icon-dir-printing.svg",
  },
  {
    id: "enterprise",
    anchorId: "custom-enterprise",
    title: "Custom Enterprise Solutions",
    description:
      "Design bespoke platforms, integrations and web/mobile applications.",
    icon: "/images/services-solutions/icon-dir-enterprise.svg",
    extraLinkLabel: "Web & App Development →",
    extraAnchorId: "web-app-development",
  },
];

export const ORGANIZATION_PATHWAYS: PathwayCardItem[] = [
  {
    title: "Digital services for public-sector needs",
    description:
      "Explore accessible citizen journeys, administrative workflows and governance requirements.",
    image: "/images/services-solutions/pathway-public-sector.jpg",
    imageAlt: "Digital citizen services at a civic center",
    bullets: [
      "Citizen portal",
      "Workflow / case routing",
      "Records and evidence planning",
    ],
    pills: [
      { label: "Custom Enterprise", anchorId: "custom-enterprise" },
      { label: "Compliance & RegTech", anchorId: "compliance-regtech" },
      { label: "Cloud", anchorId: "cloud-infrastructure" },
    ],
    note: "Procurement, jurisdiction, security and accessibility scope are established during discovery.",
  },
  {
    title: "Build a practical digital foundation",
    description:
      "Explore a staged approach to launching or evolving digital products and building customer reach.",
    image: "/images/services-solutions/pathway-digital-foundation.jpg",
    imageAlt: "Building a practical digital foundation",
    bullets: [
      "MVP website or app",
      "Cloud foundation",
      "Brand and go-to-market measurement",
    ],
    pills: [
      { label: "Web & App", anchorId: "web-app-development" },
      { label: "Marketing & Design", anchorId: "marketing-design" },
      { label: "Cloud", anchorId: "cloud-infrastructure" },
    ],
    note: "No guaranteed launch time or affordability claim.",
  },
  {
    title: "Connect digital experiences across operations",
    description:
      "Explore consistent platforms, campaigns and workflows across teams or markets.",
    image: "/images/services-solutions/pathway-connected-operations.jpg",
    imageAlt: "Connected customer operations",
    bullets: [
      "Connected customer touchpoints",
      "Process automation",
      "Governance and integration",
    ],
    pills: [
      { label: "Digital Transformation", anchorId: "digital-transformation" },
      { label: "Custom Enterprise", anchorId: "custom-enterprise" },
      { label: "Marketing & Design", anchorId: "marketing-design" },
    ],
    note: "No claim of universal market coverage.",
  },
];

export const SERVICE_SECTIONS: ServiceSectionItem[] = [
  {
    id: "cloud-infrastructure",
    badgeLabel: "Cloud & Infrastructure",
    badgeIcon: "/images/services-solutions/icon-pill-cloud.svg",
    title: "Plan infrastructure for dependable digital operations",
    subtitle:
      "Explore hosting, migration, operations and security needs around your system landscape.",
    buyerNeed:
      "Move from fragmented or aging environments toward a maintainable architecture while understanding operational risk and ownership.",
    workstreams: [
      {
        title: "Cloud discovery & migration",
        description:
          "Inventory, dependency assessment, migration options and rollback planning.",
      },
      {
        title: "Hosting & connectivity",
        description:
          "Domain/DNS, CDN, certificates, compute and storage requirements; provider and plan availability confirmed.",
      },
      {
        title: "Managed IT & security",
        description:
          "Monitoring, incident readiness, support and disaster-recovery scope. No assumed SOC coverage or 24/7 service.",
      },
      {
        title: "DevOps & integrations",
        description:
          "Deployment workflow, access, logs, API and environment management where applicable.",
      },
    ],
    outputs:
      "Architecture proposal, migration plan, environment inventory, access/responsibility matrix, validation and handover plan. Scope is set by agreement.",
    ctaLabel: "Discuss cloud requirements",
    inquiryServiceValue: "Cloud & Infrastructure",
    relatedItems: [
      {
        label: "Compliance & RegTech",
        anchorId: "compliance-regtech",
        suffix: " for governance scope; ",
      },
      {
        label: "Custom Enterprise Solutions",
        anchorId: "custom-enterprise",
        suffix: " for platform build; ",
      },
      {
        label: "Help & Support",
        href: "/help-support",
        suffix: " for an existing service.",
      },
    ],
    whatToBring:
      "Workload inventory, architectural access, approved providers, data-location requirements, identity and change windows. We never request credentials on this page.",
    scopeBoundaries:
      "Cloud charges, license scope, ongoing support, recovery commitments and security controls must be agreed. No implied cloud-partner endorsement.",
    image: "/images/services-solutions/service-cloud-infrastructure.jpg",
    imageAlt: "Dependable cloud infrastructure planning",
    imageCaption:
      "Illustrative infrastructure concept — not an actual customer architecture.",
    tintedBackground: false,
  },
  {
    id: "digital-transformation",
    badgeLabel: "Digital Transformation",
    badgeIcon: "/images/services-solutions/icon-pill-transformation.svg",
    title: "Improve the way work moves across your organization",
    subtitle:
      "Explore workflow redesign, automation and data-informed decision support.",
    buyerNeed:
      "Reduce fragmentation across manual approvals, duplicated data entry and disconnected applications.",
    workstreams: [
      {
        title: "Workflow discovery",
        description:
          "Map current roles, inputs, decisions, handoffs and bottlenecks.",
      },
      {
        title: "Automation opportunity",
        description:
          "Assess rules, integrations, exception handling and human oversight.",
      },
      {
        title: "Data & reporting",
        description:
          "Identify source systems, metric definitions, access rules and validation needs.",
      },
      {
        title: "AI-assisted workflows",
        description:
          "Identify appropriate tasks, quality evaluation, review checkpoints and risk constraints where approved.",
      },
    ],
    outputs:
      "Current/future-state process maps, prioritized backlog, integration concept, workflow prototype, measurement plan and change-management handover.",
    ctaLabel: "Discuss transformation requirements",
    inquiryServiceValue: "Digital Transformation",
    relatedItems: [
      {
        label: "Cloud & Infrastructure",
        anchorId: "cloud-infrastructure",
        suffix: " for environments; ",
      },
      {
        label: "Compliance & RegTech",
        anchorId: "compliance-regtech",
        suffix: " for policy controls; ",
      },
      {
        label: "Custom Enterprise Solutions",
        anchorId: "custom-enterprise",
        suffix: " if a new platform is required.",
      },
    ],
    whatToBring:
      "Process owner, system access through approved channels, representative test data, adoption and governance requirements.",
    scopeBoundaries:
      "No claim of autonomous decision-making, AI accuracy, guaranteed cost reduction or replacement of human review. Responsible-AI scope is assessed per use case.",
    image: "/images/services-solutions/service-digital-transformation.jpg",
    imageAlt: "Workflow transformation and handoffs",
    tintedBackground: true,
  },
  {
    id: "compliance-regtech",
    badgeLabel: "Compliance & Regulatory Technology",
    badgeIcon: "/images/services-solutions/icon-pill-compliance.svg",
    title: "Support governance and compliance workflows with digital tools",
    subtitle:
      "Explore evidence, policies and review processes aligned to your requirements.",
    buyerNeed:
      "Organize control ownership, tasks, records and reporting across complex systems and applicable obligations.",
    workstreams: [
      {
        title: "Requirements discovery",
        description:
          "Identify applicable frameworks, scope, jurisdiction, accountable parties and evidence needs.",
      },
      {
        title: "Workflow tooling",
        description:
          "Policy task tracking, evidence collection, approvals and exception management.",
      },
      {
        title: "Data governance",
        description:
          "Access boundaries, data inventory and retention workflow design, where scope permits.",
      },
      {
        title: "Reporting & integrations",
        description:
          "Connect relevant systems, create review dashboards and evidence exports.",
      },
    ],
    outputs:
      "Requirement-to-control map, workflow requirements, evidence inventory, integration design, review and acceptance plan.",
    ctaLabel: "Discuss governance requirements",
    inquiryServiceValue: "Compliance & Regulatory Technology",
    relatedItems: [
      {
        label: "Cloud & Infrastructure",
        anchorId: "cloud-infrastructure",
        suffix: " for environment/security scope; ",
      },
      {
        label: "Digital Transformation",
        anchorId: "digital-transformation",
        suffix: " for workflow automation.",
      },
    ],
    whatToBring:
      "Legal/security owner, confirmed applicable requirements, access approvals, data classification, existing control documentation.",
    scopeBoundaries:
      "No legal advice, legal determination, certification, FedRAMP authorization, SOC report or HIPAA/PCI/GDPR guarantee is implied. Evidence is required for any such claim.",
    image: "/images/services-solutions/service-compliance-regtech.jpg",
    imageAlt: "Illustrative compliance evidence matrix",
    tintedBackground: false,
  },
  {
    id: "marketing-design",
    badgeLabel: "Digital Marketing & Design",
    badgeIcon: "/images/services-solutions/icon-pill-marketing.svg",
    title: "Build a clearer brand and a better customer journey",
    subtitle:
      "Explore creative, digital experience and marketing services aligned to your goals.",
    buyerNeed:
      "Improve consistency, discoverability and ease of customer action across digital channels.",
    workstreams: [
      {
        title: "Brand strategy",
        description:
          "Identity, naming, messaging and design direction based on an approved brief.",
      },
      {
        title: "UX & creative",
        description:
          "Customer journeys, web design, content concept and campaign asset planning.",
      },
      {
        title: "Digital growth",
        description:
          "Search, paid media, content and lifecycle campaign planning. Platform and budget approval required.",
      },
      {
        title: "Measurement",
        description:
          "Conversion event definitions, attribution limits, testing and reporting cadence.",
      },
    ],
    outputs:
      "Brand/creative brief, design assets, campaign plan, landing-page requirements and measurement plan. Exact deliverables are agreed.",
    ctaLabel: "Discuss marketing & design requirements",
    inquiryServiceValue: "Digital Marketing & Design",
    relatedItems: [
      {
        label: "Custom Enterprise Solutions / Web & App Development",
        anchorId: "web-app-development",
        suffix: " for implementation; ",
      },
      {
        label: "Printing & Signage",
        anchorId: "printing-signage",
        suffix: " for physical assets.",
      },
    ],
    whatToBring:
      "Brand guidelines, audience definition, content rights, ad budget and platform access via approved channels; consent rules.",
    scopeBoundaries:
      "No guaranteed rankings, traffic, conversion or ROAS, and no paid-platform access. Media spend and production costs are separate where applicable.",
    image: "/images/services-solutions/service-marketing-design.jpg",
    imageAlt: "Original creative campaign concept",
    tintedBackground: true,
  },
  {
    id: "printing-signage",
    badgeLabel: "Printing & Signage",
    badgeIcon: "/images/services-solutions/icon-pill-printing.svg",
    title: "Extend your brand into physical spaces and materials",
    subtitle:
      "Explore print, signage and event assets aligned to your design and production requirements.",
    buyerNeed:
      "Maintain consistent messaging and quality across physical touchpoints while accounting for production and delivery constraints.",
    workstreams: [
      {
        title: "Print design",
        description:
          "Format, dimensions, quantity, color, finishes and artwork requirements.",
      },
      {
        title: "Signage planning",
        description:
          "Placement, substrate, environmental conditions, dimensions and installation responsibility.",
      },
      {
        title: "Event/retail collateral",
        description:
          "Branded materials, display concepts and production-ready specifications.",
      },
      {
        title: "Proof & production",
        description:
          "Artwork review, proof approval, supplier/fulfillment coordination where contracted.",
      },
    ],
    outputs:
      "Approved artwork, print-ready files, material/specification brief, proof signoff, agreed production and delivery schedule.",
    ctaLabel: "Discuss printing & signage",
    inquiryServiceValue: "Printing & Signage",
    relatedItems: [
      {
        label: "Marketing & Design",
        anchorId: "marketing-design",
        suffix: " for artwork/brand direction; ",
      },
      {
        label: "Pricing & Packages",
        href: "/pricing-packages",
        suffix: " for a commercial overview (not an instant print quote).",
      },
    ],
    whatToBring:
      "Artwork rights, brand files, dimensions, quantity, materials, destination, facility constraints, approvals and local-permit considerations.",
    scopeBoundaries:
      "No guaranteed turnaround, stock, installation coverage, shipping cost or global fulfillment. Any quote is subject to approved specifications.",
    image: "/images/services-solutions/service-printing-signage.jpg",
    imageAlt: "Physical signage and printed collateral",
    tintedBackground: false,
  },
  {
    id: "custom-enterprise",
    badgeLabel: "Custom Enterprise Solutions",
    badgeIcon: "/images/services-solutions/icon-pill-enterprise.svg",
    title: "Build digital platforms around specific requirements",
    subtitle:
      "Explore bespoke software, integrations and enterprise delivery approaches.",
    buyerNeed:
      "When existing tools are insufficient, define and build maintainable systems for business-specific workflows and interfaces.",
    workstreams: [
      {
        title: "Product discovery",
        description:
          "Objectives, users, journeys, functional requirements and scope.",
      },
      {
        title: "Solution design",
        description:
          "Information architecture, system boundaries, integration and data contracts.",
      },
      {
        title: "Engineering",
        description:
          "Web/mobile/platform build, APIs, approved automation, testing and deployment planning.",
      },
      {
        title: "Enterprise integration",
        description:
          "Identity, reporting, interoperability, security requirements, release and change management.",
      },
    ],
    outputs:
      "Requirements and wireframes, architecture, implementation increments, acceptance tests, deployment/handover plan. IP and source ownership are set in the agreement.",
    ctaLabel: "Discuss custom solution requirements",
    inquiryServiceValue: "Custom Enterprise Solutions",
    relatedItems: [
      {
        label: "Digital Transformation",
        anchorId: "digital-transformation",
        suffix: " for process discovery; ",
      },
      {
        label: "Cloud & Infrastructure",
        anchorId: "cloud-infrastructure",
        suffix: " for runtime; ",
      },
      {
        label: "Compliance & RegTech",
        anchorId: "compliance-regtech",
        suffix: " for control needs.",
      },
    ],
    whatToBring:
      "Product owner, approved requirements, system access, test environment, data rights, security/privacy rules and delivery capacity.",
    scopeBoundaries:
      "No promise of a specific tech stack, feature set, hosting, delivery timeline, code ownership or compliance without a scoped agreement.",
    image: "/images/services-solutions/service-custom-enterprise.jpg",
    imageAlt: "Bespoke enterprise platform prototype",
    tintedBackground: true,
    includeWebMobileSpotlight: true,
  },
];

export const WEB_MOBILE_CARDS = [
  {
    title: "Website & CMS",
    description:
      "Information architecture, content models, page wireframes, responsive frontend and agreed CMS workflows.",
  },
  {
    title: "Commerce or booking",
    description:
      "Product/booking discovery, customer journey and integration requirements. Payment and availability depend on verified systems.",
  },
  {
    title: "Custom applications",
    description:
      "Browser-based tools and native/cross-platform mobile requirements. Stack selected after discovery and approved feasibility.",
  },
  {
    title: "UX & accessibility",
    description:
      "Research/design, accessible components, responsive behavior and acceptance testing. Actual accessibility conformance requires verification.",
  },
];

export const DECISION_GUIDE_ROWS: DecisionRowItem[] = [
  {
    objective: "Modernize hosting or operations",
    sectionLabel: "Cloud & Infrastructure",
    anchorId: "cloud-infrastructure",
    whatToBring: "Workloads, provider, security and continuity needs",
  },
  {
    objective: "Improve an existing business process",
    sectionLabel: "Digital Transformation",
    anchorId: "digital-transformation",
    whatToBring: "Workflow owners, pain points and baseline",
  },
  {
    objective: "Organize control and evidence workflows",
    sectionLabel: "Compliance & RegTech",
    anchorId: "compliance-regtech",
    whatToBring: "Applicable requirements, owner and data scope",
  },
  {
    objective: "Improve customer experience or reach",
    sectionLabel: "Marketing & Design",
    anchorId: "marketing-design",
    whatToBring: "Audience, brand, channel and goals",
  },
  {
    objective: "Produce physical brand assets",
    sectionLabel: "Printing & Signage",
    anchorId: "printing-signage",
    whatToBring: "Quantity, dimensions, materials and location",
  },
  {
    objective: "Build a new platform or integration",
    sectionLabel: "Custom Enterprise / Web & App",
    anchorId: "web-app-development",
    whatToBring: "Users, requirements, systems and timeline constraints",
  },
];

export const SCALE_CARDS: ScaleCardItem[] = [
  {
    eyebrow: "Small business / foundation",
    title: "Start with a defined need",
    description:
      "A website, brand, cloud foundation or workflow improvement — scoped to one clear objective.",
    actions: [
      { label: "Explore packages", href: "/pricing-packages" },
      { label: "Request a demo", href: "/request-a-demo" },
    ],
  },
  {
    eyebrow: "Mid-market / expansion",
    title: "Prioritize integration and repeatable workflows",
    description:
      "Connect systems, standardize operations and improve the processes you already rely on.",
    actions: [
      { label: "Compare services", anchorId: "service-directory" },
      { label: "Discuss the project", anchorId: "project-inquiry" },
    ],
  },
  {
    eyebrow: "Enterprise / complex delivery",
    title: "Explore cross-system requirements",
    description:
      "Governance, procurement and phased implementation across teams or markets.",
    actions: [{ label: "Request a demo", href: "/request-a-demo" }],
    note: "No promised specialist or service tier.",
  },
];

export const HOW_WE_WORK_STEPS: HowWeWorkStep[] = [
  {
    number: "1.",
    title: "Discover",
    description:
      "Clarify goals, audience, existing environment, constraints and measures of success.",
  },
  {
    number: "2.",
    title: "Define scope",
    description:
      "Agree workstreams, assumptions, deliverables, dependencies, responsibilities and commercial terms.",
  },
  {
    number: "3.",
    title: "Design & deliver",
    description:
      "Align designs and implementation increments with agreed review checkpoints.",
  },
  {
    number: "4.",
    title: "Validate",
    description:
      "Test agreed functional, quality, security and accessibility criteria where applicable.",
  },
  {
    number: "5.",
    title: "Handover",
    description:
      "Agree documentation, ownership, support scope and improvement priorities.",
  },
];

export const KEEP_EXPLORING_CARDS: ResourceLinkCard[] = [
  {
    eyebrow: "Knowledge Hub",
    title: "Articles, reports & webinars",
    description:
      "Perspectives on cloud, delivery, security and digital workflows.",
    ctaLabel: "Visit the Knowledge Hub",
    href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
  },
  {
    eyebrow: "Pricing",
    title: "Pricing & packages",
    description:
      "Understand how engagements are structured. Pricing depends on scope and requirements.",
    ctaLabel: "View pricing & packages",
    href: "/pricing-packages",
  },
  {
    eyebrow: "Industries",
    title: "Industry-focused solutions",
    description:
      "See how these services map to specific sectors and use cases.",
    ctaLabel: "Browse industries",
    href: "/industry-focused-digital-solutions-zoiko-web-services",
  },
];

export const SERVICES_FAQS: FaqItem[] = [
  {
    question: "Which services can I explore?",
    answer:
      "Choose from cloud, transformation, compliance technology, marketing and design, printing and signage, and custom enterprise solutions including web and application development.",
  },
  {
    question: "Can multiple services be combined?",
    answer:
      "Yes. A project may involve more than one service. The team can assess the dependencies and define a proposed scope during discovery.",
  },
  {
    question: "How do I choose the right service?",
    answer:
      "Start with the business objective and review the comparison guide. If you are unsure, request a demo or send a project inquiry.",
  },
  {
    question: "Can you work with our existing systems?",
    answer:
      "Integration depends on architecture, interfaces, access, data and security requirements. These are assessed as part of discovery.",
  },
  {
    question: "How are security and compliance handled?",
    answer:
      "Applicable requirements and responsibilities should be identified and agreed. Specific controls and claims depend on validated scope and evidence.",
  },
  {
    question: "What does a project cost?",
    answer:
      "Cost depends on requirements, deliverables and delivery conditions. Explore pricing and packages or share your requirements for a scope discussion.",
  },
  {
    question: "Where do existing customers get help?",
    answer: "Visit Help & Support for existing-service assistance.",
  },
];

export const INQUIRY_INDUSTRIES: string[] = [
  "Telecommunications",
  "Financial Services & Fintech",
  "Healthcare & Life Sciences",
  "Government & Public Sector",
  "Retail & Consumer Brands",
  "Travel & Mobility",
  "Media & Entertainment",
  "SMEs & Enterprise SaaS",
  "Cybersecurity & Data Privacy",
  "Cross-industry / Other",
];

export const INQUIRY_SERVICES: string[] = [
  "Cloud & Infrastructure",
  "Digital Transformation",
  "Compliance & Regulatory Technology",
  "Digital Marketing & Design",
  "Printing & Signage",
  "Custom Enterprise Solutions",
  "Web & Application Development",
  "Multiple services / Not sure",
];

export const INQUIRY_BUDGETS: string[] = [
  "Prefer not to say",
  "Under $10,000",
  "$10,000 – $50,000",
  "$50,000 – $150,000",
  "$150,000+",
];
