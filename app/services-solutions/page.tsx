import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import ServicesSolutionsClient from "./components/ServicesSolutionsClient";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-jakarta",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Digital Services & Solutions | Zoiko Digital",
  description:
    "Explore cloud, digital transformation, compliance, creative and custom delivery services built around your business goals.",
};

export default function ServicesSolutionsPage() {
  return (
    <div className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <ServicesSolutionsClient />
    </div>
  );
}
