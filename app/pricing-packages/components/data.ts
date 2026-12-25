export type CurrencyCode = "USD" | "GBP" | "EUR";
export type BuyerSegment = "Small business" | "Mid-market" | "Enterprise";
export type QuoteIntent = "Request a quote" | "Discuss expansion";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromUsd: number;
}

export interface PackageTierItem {
  id: string;
  segment: BuyerSegment;
  segmentLabel: string;
  name: string;
  description: string;
  baseUsdPrice: number | null;
  priceHeading?: string;
  feeNote: string;
  features: string[];
  disclaimer: string;
  ctaLabel: string;
  highlighted?: boolean;
  servicePrefill: string;
}

export interface ComparisonRowItem {
  capability: string;
  starter: string;
  starterExample?: boolean;
  growth: string;
  growthExample?: boolean;
  midMarket: string;
  enterprise: string;
}

export interface PricingFaqItem {
  question: string;
  answer: string;
}

export interface EstimatorProjectType {
  id: string;
  label: string;
  requiresUsers: boolean;
  baseUsdMin: number;
  baseUsdMax: number;
}

export interface EstimatorScaleOption {
  id: string;
  label: string;
  multiplier: number;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: "USD", label: "USD – US Dollar", symbol: "$", rateFromUsd: 1 },
  { code: "GBP", label: "GBP – British Pound", symbol: "£", rateFromUsd: 0.79 },
  { code: "EUR", label: "EUR – Euro", symbol: "€", rateFromUsd: 0.92 },
];

export const BUYER_SEGMENTS: BuyerSegment[] = [
  "Small business",
  "Mid-market",
  "Enterprise",
];

export const PACKAGE_TIERS: PackageTierItem[] = [
  {
    id: "starter",
    segment: "Small business",
    segmentLabel: "Small business",
    name: "Starter",
    description: "For founders and small teams getting started.",
    baseUsdPrice: 2000,
    feeNote:
      "Indicative one-time setup (example figure, pending finance approval).",
    features: [
      "Starter website or app build",
      "Basic hosting scope (up to 10 users)*",
      "Branding essentials",
    ],
    disclaimer: "Recurring hosting, usage and taxes confirmed in your quote.",
    ctaLabel: "Request Starter quote",
    servicePrefill: "Starter package",
  },
  {
    id: "growth",
    segment: "Small business",
    segmentLabel: "Small business",
    name: "Growth",
    description: "For growing teams expanding their digital presence.",
    baseUsdPrice: 4500,
    feeNote:
      "Indicative project fee (example figure, pending finance approval).",
    features: [
      "Cloud expansion scope (up to 25 users)*",
      "Expanded branding",
      "Introductory compliance scope",
    ],
    disclaimer: "Recurring and usage charges confirmed in your quote.",
    ctaLabel: "Request Growth quote",
    highlighted: true,
    servicePrefill: "Growth package",
  },
  {
    id: "mid-market",
    segment: "Mid-market",
    segmentLabel: "Mid-market",
    name: "Mid-market",
    description: "For organizations rolling out across teams.",
    baseUsdPrice: null,
    priceHeading: "Custom quote",
    feeNote: "Scope, capacity and fees are confirmed in your quote.",
    features: [
      "Rollout and integration planning",
      "Governance and service scope",
      "Capacity defined in your scope",
    ],
    disclaimer:
      "No capacity, SLA or entitlement is implied before scope is agreed.",
    ctaLabel: "Request mid-market quote",
    servicePrefill: "Mid-market rollout",
  },
  {
    id: "enterprise",
    segment: "Enterprise",
    segmentLabel: "Enterprise",
    name: "Enterprise",
    description: "For complex, regulated or large-scale delivery.",
    baseUsdPrice: null,
    priceHeading: "Custom quote",
    feeNote: "Procurement- and requirements-led. Confirmed in your quote.",
    features: [
      "Procurement and security scope",
      "Contractual and compliance review",
      "Scale defined in your scope",
    ],
    disclaimer: "No numeric price, SLA or unlimited capacity is implied.",
    ctaLabel: "Request enterprise quote",
    servicePrefill: "Enterprise delivery",
  },
];

export const COMPARISON_ROWS: ComparisonRowItem[] = [
  {
    capability: "Commercial basis",
    starter: "One-time setup",
    starterExample: true,
    growth: "Project fee",
    growthExample: true,
    midMarket: "Custom quote",
    enterprise: "Custom quote",
  },
  {
    capability: "Website / app scope",
    starter: "Starter build",
    growth: "Expanded build",
    midMarket: "Agreed in scope",
    enterprise: "Agreed in scope",
  },
  {
    capability: "Cloud / capacity",
    starter: "Up to 10 users*",
    starterExample: true,
    growth: "Up to 25 users*",
    growthExample: true,
    midMarket: "Defined in scope",
    enterprise: "Defined in scope",
  },
  {
    capability: "Brand & marketing",
    starter: "Essentials",
    growth: "Advanced",
    midMarket: "Agreed in scope",
    enterprise: "Agreed in scope",
  },
  {
    capability: "Compliance support",
    starter: "Confirmed in quote",
    growth: "Introductory scope",
    midMarket: "Agreed in scope",
    enterprise: "Agreed in scope",
  },
  {
    capability: "Support coverage",
    starter: "Confirmed in quote",
    growth: "Confirmed in quote",
    midMarket: "Contract",
    enterprise: "Contract",
  },
  {
    capability: "Implementation / integration",
    starter: "Quote scope",
    growth: "Quote scope",
    midMarket: "Quote scope",
    enterprise: "Quote scope",
  },
  {
    capability: "Recurring / usage",
    starter: "Confirmed in quote",
    growth: "Confirmed in quote",
    midMarket: "Quote terms",
    enterprise: "Quote terms",
  },
];

export const COST_DRIVERS: string[] = [
  "Scope and complexity",
  "Capacity and users",
  "Deployment and hosting",
  "Integration",
  "Third-party charges",
  "Ongoing support",
  "Compliance requirements",
  "Market and currency",
];

export const ESTIMATOR_PROJECT_TYPES: EstimatorProjectType[] = [
  {
    id: "web-app",
    label: "Web & App Development",
    requiresUsers: true,
    baseUsdMin: 2000,
    baseUsdMax: 6500,
  },
  {
    id: "cloud-infra",
    label: "IT Infrastructure & Cloud",
    requiresUsers: true,
    baseUsdMin: 3500,
    baseUsdMax: 9500,
  },
  {
    id: "compliance",
    label: "Compliance & Regulatory Technology",
    requiresUsers: false,
    baseUsdMin: 4000,
    baseUsdMax: 12000,
  },
  {
    id: "branding",
    label: "Branding & Digital Marketing",
    requiresUsers: false,
    baseUsdMin: 1800,
    baseUsdMax: 5500,
  },
  {
    id: "printing",
    label: "Printing & Signage",
    requiresUsers: false,
    baseUsdMin: 1200,
    baseUsdMax: 4200,
  },
];

export const ESTIMATOR_SCALES: EstimatorScaleOption[] = [
  { id: "small-business", label: "Small business", multiplier: 1 },
  { id: "mid-market", label: "Mid-market", multiplier: 2.2 },
  { id: "enterprise", label: "Enterprise", multiplier: 4.0 },
];

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    question: "How much does Zoiko Digital cost?",
    answer:
      "Pricing depends on package, project scope, currency and applicable fees. View published package pricing or request a tailored quote.",
  },
  {
    question: "Are package prices monthly?",
    answer:
      "The price label identifies the billing basis. Your quote confirms any recurring fees, term and renewal conditions.",
  },
  {
    question: "Can I get a custom quote?",
    answer:
      "Yes, request a quote with your project scope and preferred package. A quote is not an order or payment.",
  },
  {
    question: "Is the calculator a final quote?",
    answer:
      "No. It provides an indicative estimate for supported configurations. Final scope and fees are confirmed in a quote.",
  },
  {
    question: "Can I upgrade an existing package?",
    answer:
      "Discuss your requirements with the commercial team. Eligibility, pricing and timing depend on your existing agreement.",
  },
];

export const QUOTE_SERVICE_OPTIONS: string[] = [
  "Starter package",
  "Growth package",
  "Mid-market rollout",
  "Enterprise delivery",
  "Web & App Development",
  "IT Infrastructure & Cloud",
  "Branding & Digital Marketing",
  "Printing & Signage",
  "Compliance & Regulatory Technology",
];

export const QUOTE_BUDGET_OPTIONS: string[] = [
  "Prefer not to say",
  "Under $5,000",
  "$5,000 - $25,000",
  "$25,000 - $75,000",
  "$75,000+",
];
