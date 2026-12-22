export type ResourceType =
  | "Article"
  | "Case study"
  | "Report"
  | "Webinar"
  | "Developer resource"
  | "Compliance update";

export interface ResourceTypeCard {
  id: ResourceType;
  title: string;
  description: string;
  ctaLabel: string;
  icon: string;
}

export interface ResourceItem {
  id: string;
  type: ResourceType;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  metaPrimary: string;
  metaSecondary: string;
  metaStacked?: boolean;
  ctaLabel: string;
  industry: string;
  topic: string;
  dateFilter: "2026-Q4" | "2026-Q3" | "On demand" | "Upcoming";
  sortOrder: number;
  previewNote: string;
}

export interface LearningPathItem {
  id: string;
  level: string;
  title: string;
  description: string;
  icon: string;
  steps: string[];
  note: string;
  filterType: ResourceType | "All";
  filterTopic: string;
}

export interface UpdateTrackItem {
  id: "executive" | "developer" | "compliance";
  title: string;
  description: string;
  checkboxDescription: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const RESOURCE_TYPE_CARDS: ResourceTypeCard[] = [
  {
    id: "Article",
    title: "Articles & Insights",
    description: "Explore perspectives, practical guidance and digital trends.",
    ctaLabel: "Browse articles",
    icon: "/images/Knowledgehub/icon-articles-insights.svg",
  },
  {
    id: "Case study",
    title: "Case Studies",
    description: "Review approved project evidence and scoped outcomes.",
    ctaLabel: "View case studies",
    icon: "/images/Knowledgehub/icon-case-studies.svg",
  },
  {
    id: "Report",
    title: "Whitepapers & Reports",
    description: "Explore research, guides and references.",
    ctaLabel: "Browse reports",
    icon: "/images/Knowledgehub/icon-whitepapers-reports.svg",
  },
  {
    id: "Webinar",
    title: "Webinars & Events",
    description: "Find approved upcoming and recorded sessions.",
    ctaLabel: "Browse webinars",
    icon: "/images/Knowledgehub/icon-webinars-events.svg",
  },
  {
    id: "Developer resource",
    title: "Developer Resources",
    description: "Explore available technical documentation and integration guidance.",
    ctaLabel: "Browse developer resources",
    icon: "/images/Knowledgehub/icon-developer-resources.svg",
  },
  {
    id: "Compliance update",
    title: "Compliance Updates",
    description: "Review dated regulatory and governance information.",
    ctaLabel: "Browse compliance updates",
    icon: "/images/Knowledgehub/icon-compliance-updates.svg",
  },
];

export const INDUSTRIES: string[] = [
  "All industries",
  "Telecommunications",
  "Financial Services & Fintech",
  "Healthcare & Life Sciences",
  "Government & Public Sector",
  "Retail & Consumer Brands",
  "Travel & Mobility",
  "Media & Entertainment",
  "SMEs & Enterprise SaaS",
  "Cybersecurity & Data Privacy",
  "Cross-industry",
];

export const RESOURCE_TYPE_OPTIONS: string[] = [
  "All resources",
  "Article",
  "Case study",
  "Report",
  "Webinar",
  "Developer resource",
  "Compliance update",
];

export const TOPIC_OPTIONS: string[] = [
  "All topics",
  "Cloud & Infrastructure",
  "Workflow & Automation",
  "Governance & Compliance",
  "Security & Identity",
  "Accessibility & Design",
  "Marketing & Brand",
];

export const DATE_OPTIONS: string[] = [
  "Any time",
  "Q4 2026 (Oct–Dec)",
  "Q3 2026 (Jul–Sep)",
  "On demand",
  "Upcoming",
];

export const SORT_OPTIONS: string[] = ["Newest", "Oldest", "Title A–Z"];

export const SAMPLE_RESOURCES: ResourceItem[] = [
  {
    id: "pragmatic-cloud-migration",
    type: "Article",
    title: "Planning a pragmatic cloud migration",
    description:
      "A practical walk-through of inventory, dependency mapping and rollback planning for moving workloads to a maintainable cloud environment.",
    image: "/images/Knowledgehub/resource-cloud-migration-planning.jpg",
    imageAlt: "Pragmatic cloud migration planning",
    metaPrimary: "Nov 2026",
    metaSecondary: "Zoiko editorial",
    ctaLabel: "Read article",
    industry: "SMEs & Enterprise SaaS",
    topic: "Cloud & Infrastructure",
    dateFilter: "2026-Q4",
    sortOrder: 12,
    previewNote:
      "Example article layout. Full published editorial articles appear here once approved and released.",
  },
  {
    id: "workflow-automation-mid-market",
    type: "Case study",
    title: "Workflow automation in a mid-market operation",
    description:
      "An example case layout showing challenge, approach and scoped outcome. Real cases appear only with verified evidence, scope and consent.",
    image: "/images/Knowledgehub/resource-workflow-automation.jpg",
    imageAlt: "Illustrative mid-market workflow automation",
    metaPrimary: "Sep 2026",
    metaSecondary: "Scope & evidence verified before publishing",
    metaStacked: true,
    ctaLabel: "View case study",
    industry: "Financial Services & Fintech",
    topic: "Workflow & Automation",
    dateFilter: "2026-Q3",
    sortOrder: 8,
    previewNote:
      "Example case study layout. Customer outcomes are published only with verified metrics, defined scope and explicit client consent.",
  },
  {
    id: "governance-evidence-workflows",
    type: "Report",
    title: "Reference guide: governance evidence workflows",
    description:
      "A reference layout for a research report, with format and access conditions shown on the detail page before any download.",
    image: "/images/Knowledgehub/resource-governance-evidence-workflows.jpg",
    imageAlt: "Governance evidence workflows reference guide",
    metaPrimary: "Aug 2026",
    metaSecondary: "PDF · 1.2 MB",
    ctaLabel: "View report",
    industry: "Healthcare & Life Sciences",
    topic: "Governance & Compliance",
    dateFilter: "2026-Q3",
    sortOrder: 6,
    previewNote:
      "Example report layout. When published, the detail page specifies file format (PDF · 1.2 MB), edition date and any access conditions prior to download.",
  },
  {
    id: "modernizing-telecom-self-service",
    type: "Webinar",
    title: "Modernizing telecom self-service",
    description:
      "An on-demand session layout. Recordings appear only when an approved media asset and captions exist.",
    image: "/images/Knowledgehub/resource-telecom-self-service.jpg",
    imageAlt: "Webinar on modernizing telecom self-service",
    metaPrimary: "On demand",
    metaSecondary: "On demand",
    ctaLabel: "Register",
    industry: "Telecommunications",
    topic: "Workflow & Automation",
    dateFilter: "On demand",
    sortOrder: 5,
    previewNote:
      "Example on-demand webinar layout. Playback is enabled once an approved recording and accessibility captions are attached.",
  },
  {
    id: "integration-guide-identity-access",
    type: "Developer resource",
    title: "Integration guide: identity and access",
    description:
      "A developer-resource layout showing version, last-reviewed date and access conditions. Examples use synthetic values only.",
    image: "/images/Knowledgehub/resource-identity-access-integration.jpg",
    imageAlt: "Identity and access integration documentation",
    metaPrimary: "Nov 2026",
    metaSecondary: "v1 · reviewed Nov 2026",
    ctaLabel: "View documentation",
    industry: "Cybersecurity & Data Privacy",
    topic: "Security & Identity",
    dateFilter: "2026-Q4",
    sortOrder: 11,
    previewNote:
      "Example developer documentation layout (v1 · reviewed Nov 2026). All configuration snippets in samples use synthetic values only.",
  },
  {
    id: "data-privacy-review-checklist",
    type: "Compliance update",
    title: "Data-privacy review checklist",
    description:
      "A compliance-update layout with jurisdiction, dates and sources. Informational only — not legal advice or a compliance guarantee.",
    image: "/images/Knowledgehub/resource-data-privacy-checklist.jpg",
    imageAlt: "Data-privacy review checklist",
    metaPrimary: "Oct 2026",
    metaSecondary: "Informational · jurisdiction noted",
    ctaLabel: "Read update",
    industry: "Cybersecurity & Data Privacy",
    topic: "Governance & Compliance",
    dateFilter: "2026-Q4",
    sortOrder: 10,
    previewNote:
      "Example compliance update layout. Provided for informational context with jurisdiction and primary sources noted — not legal advice.",
  },
  {
    id: "designing-accessible-digital-services",
    type: "Article",
    title: "Designing accessible digital services",
    description:
      "An example article on accessible components, responsive behavior and acceptance testing for public-facing services.",
    image: "/images/Knowledgehub/resource-accessible-digital-services.jpg",
    imageAlt: "Designing accessible digital services",
    metaPrimary: "Oct 2026",
    metaSecondary: "Zoiko editorial",
    ctaLabel: "Read article",
    industry: "Cross-industry",
    topic: "Accessibility & Design",
    dateFilter: "2026-Q4",
    sortOrder: 9,
    previewNote:
      "Example editorial article layout covering accessible UI patterns, keyboard navigation and acceptance criteria.",
  },
  {
    id: "planning-secure-cloud-foundations",
    type: "Webinar",
    title: "Planning secure cloud foundations",
    description:
      "An upcoming-session layout. Registration is confirmed only through an approved event provider; no ticket is implied here.",
    image: "/images/Knowledgehub/resource-secure-cloud-foundations.jpg",
    imageAlt: "Webinar on secure cloud foundations",
    metaPrimary: "Upcoming",
    metaSecondary: "Upcoming · register via provider",
    ctaLabel: "Register",
    industry: "Travel & Mobility",
    topic: "Cloud & Infrastructure",
    dateFilter: "Upcoming",
    sortOrder: 4,
    previewNote:
      "Example upcoming webinar layout. Live session registration is confirmed exclusively through the approved event provider.",
  },
  {
    id: "measuring-digital-marketing-outcomes",
    type: "Article",
    title: "Measuring digital marketing outcomes",
    description:
      "An example article on defining conversion events, attribution limits and reporting cadence without over-claiming results.",
    image: "/images/Knowledgehub/resource-digital-marketing-outcomes.jpg",
    imageAlt: "Measuring digital marketing outcomes",
    metaPrimary: "Sep 2026",
    metaSecondary: "Zoiko editorial",
    ctaLabel: "Read article",
    industry: "Media & Entertainment",
    topic: "Marketing & Brand",
    dateFilter: "2026-Q3",
    sortOrder: 7,
    previewNote:
      "Example marketing analytics layout focusing on practical measurement definitions and realistic reporting cadences.",
  },
  {
    id: "research-notes-enterprise-integration",
    type: "Report",
    title: "Research notes: enterprise integration patterns",
    description:
      "A report layout covering integration patterns and trade-offs. Access conditions and file details are shown on the detail page.",
    image: "/images/Knowledgehub/resource-enterprise-integration-patterns.jpg",
    imageAlt: "Enterprise integration patterns research",
    metaPrimary: "Aug 2026",
    metaSecondary: "PDF · 2.0 MB",
    ctaLabel: "View report",
    industry: "SMEs & Enterprise SaaS",
    topic: "Cloud & Infrastructure",
    dateFilter: "2026-Q3",
    sortOrder: 3,
    previewNote:
      "Example technical report layout (PDF · 2.0 MB). Access conditions and publication metadata appear on the detail view.",
  },
  {
    id: "signage-and-print-production-basics",
    type: "Article",
    title: "Signage and print production basics",
    description:
      "An example article on preparing artwork, proofs and production specifications for consistent physical brand assets.",
    image: "/images/Knowledgehub/resource-signage-print-production.jpg",
    imageAlt: "Signage and print production basics",
    metaPrimary: "Jul 2026",
    metaSecondary: "Zoiko editorial",
    ctaLabel: "Read article",
    industry: "Retail & Consumer Brands",
    topic: "Marketing & Brand",
    dateFilter: "2026-Q3",
    sortOrder: 2,
    previewNote:
      "Example production guide layout for print proofs, color tolerances and physical signage specifications.",
  },
  {
    id: "governance-notes-public-services",
    type: "Compliance update",
    title: "Governance notes for public services",
    description:
      "A compliance-update layout for the public sector, with scope and primary sources. Informational context only.",
    image: "/images/Knowledgehub/resource-governance-public-services.jpg",
    imageAlt: "Governance notes for public services",
    metaPrimary: "Jul 2026",
    metaSecondary: "Informational · sources linked",
    ctaLabel: "Read update",
    industry: "Government & Public Sector",
    topic: "Governance & Compliance",
    dateFilter: "2026-Q3",
    sortOrder: 1,
    previewNote:
      "Example public-sector governance update layout with scope boundaries and primary source references.",
  },
];

export const LEARNING_PATHS: LearningPathItem[] = [
  {
    id: "compliance-foundations",
    level: "Beginner",
    title: "Compliance foundations",
    description:
      "For teams exploring compliance automation: map requirements, assess workflow tools and outline implementation controls.",
    icon: "/images/Knowledgehub/icon-compliance-foundations.svg",
    steps: [
      "Compliance fundamentals",
      "Automation tools and evidence workflows",
      "Implementation and review planning",
    ],
    note: "Estimated effort is shown once module content is verified. No certificate or credential is implied.",
    filterType: "Compliance update",
    filterTopic: "Governance & Compliance",
  },
  {
    id: "cloud-scaling",
    level: "Intermediate",
    title: "Cloud scaling",
    description:
      "For teams evaluating scalable infrastructure: assess architecture and plan a transition.",
    icon: "/images/Knowledgehub/icon-cloud-scaling.svg",
    steps: [
      "Architecture planning",
      "Migration strategies",
      "Performance and operational optimization",
    ],
    note: "Estimated effort is shown once module content is verified. No certificate or credential is implied.",
    filterType: "All",
    filterTopic: "Cloud & Infrastructure",
  },
];

export const UPDATE_TRACKS: UpdateTrackItem[] = [
  {
    id: "executive",
    title: "Executive updates",
    description: "Strategy, business and industry insight.",
    checkboxDescription: "Strategy, business and industry insight.",
  },
  {
    id: "developer",
    title: "Developer alerts",
    description:
      "Technical guidance, release information and documentation updates where available.",
    checkboxDescription: "Technical guidance and release information.",
  },
  {
    id: "compliance",
    title: "Compliance digest",
    description:
      "Dated governance and regulatory information with scope and sources.",
    checkboxDescription: "Dated governance and regulatory information.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What resources can I find here?",
    answer:
      "Browse articles, case studies, reports, webinars, technical resources and compliance updates when published and available.",
  },
  {
    question: "How do I find information for my industry?",
    answer:
      "Choose your industry from the library filters, optionally add a topic or resource type, and apply your selection.",
  },
  {
    question: "Can I download reports?",
    answer:
      "Where a report is available for download, its detail page identifies the file and access conditions. Some resources may have registration or permission requirements.",
  },
  {
    question: "How do I register for a webinar?",
    answer:
      "Open a verified upcoming event. Follow the available registration instructions; registration is confirmed only through the approved event process.",
  },
  {
    question: "Are learning paths accredited?",
    answer:
      "The paths organize available learning resources. They do not imply accreditation or certification unless explicitly verified and stated.",
  },
  {
    question: "Are compliance updates legal advice?",
    answer:
      "They provide informational context, date and references. Applicable requirements depend on your circumstances; consult qualified advisers for specific guidance.",
  },
  {
    question: "How do I change or stop updates?",
    answer:
      "Use the preference or unsubscribe link in an update. Changes take effect when confirmed by the approved subscription process.",
  },
  {
    question: "Where do existing customers get assistance?",
    answer:
      "Visit Help & Support for existing-service assistance rather than submitting a sales request.",
  },
];
