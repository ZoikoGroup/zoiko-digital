export type DiscussionType = "Product demo" | "Specialist consultation";

export interface StepCardItem {
  title: string;
  description: string;
  icon: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const HERO_CHECKLIST: string[] = [
  "Explore approaches relevant to your industry and goals.",
  "Discuss service fit, integration needs and delivery considerations.",
  "Understand the next steps for evaluating a potential project.",
];

export const ORGANIZATION_SIZES: string[] = [
  "1–10 employees",
  "11–50 employees",
  "51–200 employees",
  "201–1,000 employees",
  "1,000+ employees",
];

export const DEMO_INDUSTRIES: string[] = [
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

export const SERVICE_INTERESTS: string[] = [
  "Web & App Development",
  "Cloud & IT Infrastructure",
  "Branding & Digital Marketing",
  "Printing & Signage",
  "Compliance & Regulatory Technology",
  "Custom Software & Automation",
  "Other / Not sure",
];

export const WHAT_TO_EXPECT_STEPS: StepCardItem[] = [
  {
    title: "Send your request",
    description:
      "Share your industry, interests and goals so we can understand the context.",
    icon: "/images/request-a-demo/icon-step-send.svg",
  },
  {
    title: "Review your requirements",
    description:
      "The request is routed to the appropriate team based on your information and availability.",
    icon: "/images/request-a-demo/icon-step-review.svg",
  },
  {
    title: "Agree on a next step",
    description:
      "If a walkthrough or technical discussion is appropriate, the team will coordinate the next step using your contact details.",
    icon: "/images/request-a-demo/icon-step-agree.svg",
  },
];

export const GENERAL_AGENDA_ITEMS: string[] = [
  "Your goals and current workflow",
  "Relevant digital service approaches",
  "Integration and delivery considerations",
  "Questions and next-step options",
];

export const SECTOR_AGENDA_TOPICS: Record<string, string[]> = {
  Telecommunications: [
    "Self-service customer portals and digital onboarding",
    "Network and service integration workflows",
    "Scalable cloud architecture and operational resilience",
  ],
  "Financial Services & Fintech": [
    "Compliance evidence workflows and audit readiness",
    "Secure customer portals and API integration",
    "Identity verification and data governance controls",
  ],
  "Healthcare & Life Sciences": [
    "Privacy-conscious patient and clinical workflow portals",
    "Interoperability across systems and data pipelines",
    "Governance, access control and documentation readiness",
  ],
  "Government & Public Sector": [
    "Accessible digital public services and service portals",
    "Procurement, security and regulatory documentation",
    "Legacy modernization and phased delivery planning",
  ],
  "Retail & Consumer Brands": [
    "E-commerce storefronts and omnichannel brand consistency",
    "Digital campaigns, print and physical signage alignment",
    "Performance optimization and analytics instrumentation",
  ],
  "Travel & Mobility": [
    "Booking workflows, mobile experiences and real-time updates",
    "Multi-region cloud reliability and partner integrations",
    "Customer support automation and service visibility",
  ],
  "Media & Entertainment": [
    "High-traffic digital platforms and content delivery",
    "Audience analytics and conversion measurement",
    "Creative production and brand system consistency",
  ],
  "SMEs & Enterprise SaaS": [
    "Multi-tenant SaaS architecture and identity integration",
    "Cloud migration planning and cost-aware scaling",
    "Workflow automation and internal tooling",
  ],
  "Cybersecurity & Data Privacy": [
    "Identity and access management integration patterns",
    "Privacy review workflows and evidence tracking",
    "Security posture visibility and vendor risk alignment",
  ],
  "Cross-industry / Other": [
    "Core web, cloud and workflow modernization options",
    "Cross-system integration and delivery phasing",
    "Governance, security and ongoing support options",
  ],
};

export const DEMO_FAQS: FaqItem[] = [
  {
    question: "What will happen during a demo?",
    answer:
      "The discussion can explore relevant services, your goals and potential approaches. The exact scope depends on what you share and the team’s availability.",
  },
  {
    question: "Is submitting this form a confirmed appointment?",
    answer:
      "No. It sends a request for review. A meeting is confirmed only when you receive a confirmed appointment through an approved scheduling or follow-up process.",
  },
  {
    question: "Can I request a technical discussion?",
    answer:
      "Choose a specialist consultation if available. Share your architecture or integration goals without including confidential details.",
  },
  {
    question: "Do I need to know the service I want?",
    answer:
      "No. Choose Not sure when you are still exploring. You can explain your goals in the optional context field.",
  },
  {
    question: "Can I discuss compliance needs?",
    answer:
      "Yes. Discuss the relevant regulatory, privacy and security requirements during discovery. Applicable controls and responsibilities depend on the agreed scope.",
  },
  {
    question: "How much will a project cost?",
    answer:
      "Project cost depends on the scope, complexity and delivery requirements. Explore pricing and packages or discuss your goals.",
  },
  {
    question: "What if I already use Zoiko Digital?",
    answer:
      "For help with an existing service, visit Help & Support instead of submitting a demo request.",
  },
];
