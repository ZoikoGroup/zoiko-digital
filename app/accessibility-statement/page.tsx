import { Metadata } from "next";
import AccessibilityStatement from "./accessibility";

export const metadata: Metadata = {
  title: "Website Accessibility Statement | Zoiko Digital",
  description:
    "Discover Zoiko Digital accessibility efforts, including inclusive design, assistive technology support, WCAG standards, and accessible digital services.",
};

export default function AccessibilityStatementPage() {
  return <AccessibilityStatement />;
}
