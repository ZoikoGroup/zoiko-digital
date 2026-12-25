import type { Metadata } from "next";
import SupportPortal from "./components/SupportPortal";

export const metadata: Metadata = {
  title: "Client support request | Zoiko Digital",
  description: "Sign in to send a support request to Zoiko Digital.",
  robots: { index: false, follow: false },
};

export default function SupportPortalPage() {
  return <SupportPortal />;
}
