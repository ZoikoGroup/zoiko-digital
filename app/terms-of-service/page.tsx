import { Metadata } from "next";
import TermsOfServicePage from "./terms-of-service ";

export const metadata: Metadata = {
    title: "Terms of Service & Conditions | Zoiko Digital",
    description:
        "Read Zoiko Digital terms of service to understand the rules, conditions, user responsibilities, and legal terms for using our website and services.",
};

export default function(){
    return(
        <>
            <TermsOfServicePage/>
        </>
    )
}
