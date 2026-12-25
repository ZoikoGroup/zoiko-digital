import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import IndustrySolutionsClient from "./components/IndustrySolutionsClient";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Industry-Focused Digital Solutions | Zoiko Digital",
  description:
    "Explore digital services tailored to telecommunications, financial services, healthcare, public sector, retail, mobility, media, SaaS, and cross-industry security.",
};

export default function IndustrySolutionsPage() {
  return (
    <div className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <IndustrySolutionsClient />
    </div>
  );
}
