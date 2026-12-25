import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import RequestDemoClient from "./components/RequestDemoClient";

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
  title: "Request a Personalized Demo | Zoiko Digital",
  description:
    "Tell us what you want to achieve. Explore relevant digital services, discuss your current challenges and identify a potential next step with our team.",
};

export default function RequestDemoPage() {
  return (
    <div className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <RequestDemoClient />
    </div>
  );
}
