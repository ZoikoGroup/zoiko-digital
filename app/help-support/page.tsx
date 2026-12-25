import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import HelpSupportClient from "./components/HelpSupportClient";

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
  title: "Help & Support Center | Zoiko Digital",
  description:
    "Find support guidance for your Zoiko Digital service, or contact our team for help with an issue.",
};

export default function HelpSupportPage() {
  return (
    <div className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <HelpSupportClient />
    </div>
  );
}
