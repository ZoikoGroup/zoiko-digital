import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import KnowledgeHubClient from "./components/KnowledgeHubClient";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-jakarta",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Knowledge Hub: Articles, Reports & Webinars | Zoiko Digital",
  description:
    "Find articles, project evidence, research, webinars, technical guidance and compliance updates relevant to your organization and interests.",
};

export default function KnowledgeHubPage() {
  return (
    <div className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <KnowledgeHubClient />
    </div>
  );
}
