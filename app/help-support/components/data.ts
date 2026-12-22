export type SupportTopicName =
  | "Getting started"
  | "Billing & plans"
  | "Deployments"
  | "Security & access"
  | "Performance"
  | "API & integrations";

export interface SupportTopicCard {
  id: SupportTopicName;
  title: string;
  description: string;
  icon: string;
}

export interface SupportArticleItem {
  id: string;
  topic: SupportTopicName;
  title: string;
  description: string;
  appliesTo: string;
  reviewedStatus: string;
  sortOrder: number;
}

export interface HelpRouteCard {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  icon: string;
  targetId: "contact-support" | "service-status";
  presetTopic?: SupportTopicName;
  focusReference?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SUPPORT_TOPIC_CARDS: SupportTopicCard[] = [
  {
    id: "Getting started",
    title: "Getting started",
    description: "Find setup and onboarding guidance for supported services.",
    icon: "/images/help-support/icon-topic-getting-started.svg",
  },
  {
    id: "Billing & plans",
    title: "Billing & plans",
    description: "Explore invoice, payment and plan-related support.",
    icon: "/images/help-support/icon-topic-billing.svg",
  },
  {
    id: "Deployments",
    title: "Deployments",
    description: "Find applicable release and deployment guidance.",
    icon: "/images/help-support/icon-topic-deployments.svg",
  },
  {
    id: "Security & access",
    title: "Security & access",
    description: "Get help with secure access and account-related questions.",
    icon: "/images/help-support/icon-topic-security.svg",
  },
  {
    id: "Performance",
    title: "Performance",
    description: "Explore monitoring and troubleshooting guidance.",
    icon: "/images/help-support/icon-topic-performance.svg",
  },
  {
    id: "API & integrations",
    title: "API & integrations",
    description: "Find approved technical and integration guidance.",
    icon: "/images/help-support/icon-topic-api.svg",
  },
];

export const SUPPORT_TOPIC_OPTIONS: string[] = [
  "All topics",
  "Getting started",
  "Billing & plans",
  "Deployments",
  "Security & access",
  "Performance",
  "API & integrations",
];

export const SUPPORT_SORT_OPTIONS: string[] = [
  "Relevance",
  "Topic A–Z",
  "Title A–Z",
];

export const CANDIDATE_ARTICLES: SupportArticleItem[] = [
  {
    id: "first-application-deployment",
    topic: "Getting started",
    title: "First application deployment",
    description:
      "Prerequisites, approved environment and role, a verified workflow, expected result and a safe rollback boundary. Applicability depends on your service and version.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 1,
  },
  {
    id: "custom-domain-setup",
    topic: "Getting started",
    title: "Custom domain setup",
    description:
      "Domain ownership, DNS records and validation steps, with propagation variability. Available only where the service supports custom domains.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 2,
  },
  {
    id: "understanding-an-invoice",
    topic: "Billing & plans",
    title: "Understanding an invoice",
    description:
      "Invoice format, line items and tax terminology with a redacted example. Account-specific details require a verified billing channel.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 3,
  },
  {
    id: "plan-upgrade-or-downgrade",
    topic: "Billing & plans",
    title: "Plan upgrade or downgrade",
    description:
      "Eligibility, proration, renewal and cancellation terms through an authorized change flow. No refund or downgrade guarantee.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 4,
  },
  {
    id: "rollback-guidance",
    topic: "Deployments",
    title: "Rollback guidance",
    description:
      "Backups, change windows, expected checks, data-loss risk and when to contact support. Availability depends on environment and permissions.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 5,
  },
  {
    id: "autoscaling-configuration",
    topic: "Deployments",
    title: "Autoscaling configuration",
    description:
      "Prerequisites, safe bounds, monitoring and revert criteria. Supported only where the service offers autoscaling.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 6,
  },
  {
    id: "sso-setup",
    topic: "Security & access",
    title: "Single sign-on (SSO) setup",
    description:
      "Supported identity integration, authorized roles, recovery path and safe configuration steps. Not available for all services.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 7,
  },
  {
    id: "api-credential-rotation",
    topic: "Security & access",
    title: "API credential rotation",
    description:
      "Secure storage, staged rotation and revocation in an approved workflow. We never ask you for your credentials.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 8,
  },
  {
    id: "reading-logs-and-metrics",
    topic: "Performance",
    title: "Reading logs and metrics",
    description:
      "What signals mean and how to reference sanitized diagnostics safely. Never share production logs or secrets.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 9,
  },
  {
    id: "slow-response-troubleshooting",
    topic: "Performance",
    title: "Slow response troubleshooting",
    description:
      "Safe diagnostic steps, baselines and symptoms, distinguishing a local issue from a broader incident.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 10,
  },
  {
    id: "api-authentication",
    topic: "API & integrations",
    title: "API authentication",
    description:
      "Authentication method, version, scopes and synthetic examples. Endpoints and permissions depend on the published API.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 11,
  },
  {
    id: "connecting-a-git-repository",
    topic: "API & integrations",
    title: "Connecting a Git repository",
    description:
      "Supported providers, permissions, a test workflow and disconnect/recovery guidance.",
    appliesTo: "Applies to: your service & version",
    reviewedStatus: "Reviewed: pending verification",
    sortOrder: 12,
  },
];

export const HELP_ROUTE_CARDS: HelpRouteCard[] = [
  {
    id: "account-access",
    title: "Account access or recovery",
    description:
      "Use the verified account recovery route or contact support. Never share passwords, one-time codes or reset tokens.",
    ctaLabel: "Contact support",
    icon: "/images/help-support/icon-route-account.svg",
    targetId: "contact-support",
    presetTopic: "Security & access",
  },
  {
    id: "billing-issue",
    title: "Billing or plan issue",
    description:
      "Use your authorized billing or support channel. Don’t include card numbers or full invoices.",
    ctaLabel: "Contact support",
    icon: "/images/help-support/icon-route-billing.svg",
    targetId: "contact-support",
    presetTopic: "Billing & plans",
  },
  {
    id: "technical-issue",
    title: "Technical issue",
    description:
      "Open a support request with your affected service, topic and impact.",
    ctaLabel: "Contact support",
    icon: "/images/help-support/icon-route-technical.svg",
    targetId: "contact-support",
    presetTopic: "Deployments",
  },
  {
    id: "security-incident",
    title: "Potential security incident",
    description:
      "Use the confidential security-reporting route. Avoid secrets and sensitive evidence in a public form.",
    ctaLabel: "Contact support",
    icon: "/images/help-support/icon-route-security.svg",
    targetId: "contact-support",
    presetTopic: "Security & access",
  },
  {
    id: "existing-request",
    title: "Existing request",
    description:
      "Use the approved follow-up channel and include your request reference. Don’t open a duplicate.",
    ctaLabel: "Go to follow-up",
    icon: "/images/help-support/icon-route-existing.svg",
    targetId: "contact-support",
    focusReference: true,
  },
  {
    id: "service-disruption",
    title: "Service disruption",
    description:
      "Check service status where available, then report the impact. We don’t imply real-time monitoring.",
    ctaLabel: "View status",
    icon: "/images/help-support/icon-route-disruption.svg",
    targetId: "service-status",
  },
];

export const SERVICE_AREAS: string[] = [
  "Cloud & Infrastructure",
  "Web & Application Hosting",
  "Managed IT Services",
  "Compliance & RegTech",
  "Billing & Account Administration",
  "APIs & Developer Integrations",
  "Other Zoiko Digital Service",
];

export const IMPACT_LEVELS: string[] = [
  "Low — minor question or non-blocking issue",
  "Moderate — workflow degraded, workaround available",
  "High — significant impact on service usage",
  "Critical — service unavailable for users",
];

export const SUPPORT_FAQS: FaqItem[] = [
  {
    question: "Where do I start?",
    answer:
      "Search support articles or browse a topic. You can contact support directly if you need assistance.",
  },
  {
    question: "What should I include in a request?",
    answer:
      "Share your affected service, topic, a brief issue description and impact. Do not include passwords, codes, payment details or confidential records.",
  },
  {
    question: "How do I get help with an invoice?",
    answer:
      "Choose Billing & plans. Use your verified billing or support channel for account-specific information.",
  },
  {
    question: "What happens after I submit?",
    answer:
      "Your request is reviewed after it is durably accepted. Response and resolution depend on the service, issue and applicable support arrangements.",
  },
  {
    question: "Can I check an existing request?",
    answer:
      "Use your approved support follow-up channel and request reference. Secure tracking is available only where supported.",
  },
  {
    question: "How do I report a security concern?",
    answer:
      "Use the approved security reporting route if available. Otherwise contact support with a minimal description and wait for secure handling instructions.",
  },
  {
    question: "How can I learn about new services?",
    answer:
      "Explore Services & Solutions or Pricing & Packages. For a walkthrough, Request a demo. These are separate from support.",
  },
];

export const OTHER_RESOURCES_CARDS = [
  {
    eyebrow: "Learn",
    title: "Knowledge Hub",
    description: "Articles, reports and webinars for broader digital learning.",
    ctaLabel: "Visit the Knowledge Hub",
    href: "/zoiko-web-knowledge-hub-articles-reports-webinars",
  },
  {
    eyebrow: "Evaluate",
    title: "Services & Pricing",
    description: "Explore services and how engagements are structured.",
    ctaLabel: "Explore services",
    href: "/services-solutions",
  },
  {
    eyebrow: "Talk to us",
    title: "Request a demo",
    description: "For a commercial walkthrough rather than a support issue.",
    ctaLabel: "Request a demo",
    href: "/request-a-demo",
  },
];
