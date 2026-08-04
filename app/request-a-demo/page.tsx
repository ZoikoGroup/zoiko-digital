import { Metadata } from "next";
import RequestDemoPage from "./request";

export const metadata: Metadata = {
    title: "Request a Personalized Demo Today | Zoiko Digital",
    description:
        "Request a demo from Zoiko Digital and explore tailored cloud, AI, compliance, and IT solutions designed to transform your business and drive growth.",
};

export default function(){
    return(
        <RequestDemoPage/>
    )
}
