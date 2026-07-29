import { Metadata } from "next";
export const metadata={
    title:
"Zoiko Pay | Ledger-First Payments & Treasury Platform",
description: 
"Zoiko Pay is a ledger-first payments and treasury platform powering global commerce with atomic transactions, programmable risk & regulator-grade compliance"
}

import Contact from "./home/components/contact";
import CoreSolutions from "./home/components/coresolutions";
import CTASection from "./home/components/ctasection";
import SectorExpertiseSection from "./home/components/expertisesection";
import GlobalPresence from "./home/components/globalpresence";
import HeroZWS from "./home/components/homehero";
import InsightsSection from "./home/components/insightsection";
import TrustedByGlobalLeaders from "./home/components/trustedbyglobal";


export default function(){
    return(
        <>
            <HeroZWS/>
            <GlobalPresence/>
            <CoreSolutions/>
            <SectorExpertiseSection/>
            <TrustedByGlobalLeaders/>
            <InsightsSection/>
            <CTASection/>
            <Contact/>
        </>
    )
}