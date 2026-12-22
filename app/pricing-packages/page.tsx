import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import PricingPackagesClient from "./components/PricingPackagesClient";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pricing & Packages | Zoiko Digital",
  description:
    "Compare service packages, explore a project estimate, or request a quote tailored to your requirements.",
};

export default function PricingPackagesPage() {
  return (
    <div className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <PricingPackagesClient />
    </div>
  );
}
