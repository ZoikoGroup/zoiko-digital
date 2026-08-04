import { Metadata } from "next";
import React from "react";
import Pricing from "./Pricing";

export const metadata: Metadata = {
  title: "Affordable Pricing Packages & Plans | Zoiko Digital",
  description:
    "Explore affordable pricing packages and plans from Zoiko Digital for web development, cloud solutions, compliance, and digital transformation services.",
};

export default function PricingPackagesPage() {
  return (
  <Pricing />
  
  );
}
