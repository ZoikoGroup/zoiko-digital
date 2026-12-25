"use client";

import { useState } from "react";
import ComparePackagesSection from "./ComparePackagesSection";
import { CurrencyCode, QuoteIntent } from "./data";
import EstimateSection from "./EstimateSection";
import HeroSection from "./HeroSection";
import OtherPathsSection from "./OtherPathsSection";
import PackagesSection from "./PackagesSection";
import PricingFaqSection from "./PricingFaqSection";
import RequestQuoteSection from "./RequestQuoteSection";

export default function PricingPackagesClient() {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [intent, setIntent] = useState<QuoteIntent>("Request a quote");
  const [serviceInterest, setServiceInterest] = useState("");
  const [projectDetails, setProjectDetails] = useState("");

  const scrollToQuoteForm = () => {
    const el = document.getElementById("request-quote");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleRequestPackageQuote = (servicePrefill: string) => {
    setIntent("Request a quote");
    setServiceInterest(servicePrefill);
    scrollToQuoteForm();
  };

  const handleUseEstimateInQuote = (
    serviceValue: string,
    detailsNote: string
  ) => {
    setIntent("Request a quote");
    setServiceInterest(serviceValue);
    setProjectDetails(detailsNote);
    scrollToQuoteForm();
  };

  const handleDiscussExpansion = () => {
    setIntent("Discuss expansion");
    scrollToQuoteForm();
  };

  return (
    <main className="w-full overflow-x-clip bg-white">
      <HeroSection />
      <PackagesSection
        currency={currency}
        onCurrencyChange={setCurrency}
        onRequestPackageQuote={handleRequestPackageQuote}
      />
      <ComparePackagesSection />
      <EstimateSection
        currency={currency}
        onUseEstimateInQuote={handleUseEstimateInQuote}
      />
      <PricingFaqSection />
      <RequestQuoteSection
        intent={intent}
        onIntentChange={setIntent}
        serviceInterest={serviceInterest}
        onServiceInterestChange={setServiceInterest}
        projectDetails={projectDetails}
        onProjectDetailsChange={setProjectDetails}
      />
      <OtherPathsSection onDiscussExpansion={handleDiscussExpansion} />
    </main>
  );
}
