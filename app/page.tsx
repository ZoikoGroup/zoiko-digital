import { Metadata } from "next";
export const metadata: Metadata = {
    title:
"AI & Digital Transformation Company | Zoiko Digital",
description: 
"Zoiko Digital is a global AI and digital transformation company delivering software development, cloud, cybersecurity and compliance solutions worldwide."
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
