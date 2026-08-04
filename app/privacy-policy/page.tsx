import { Metadata } from "next";
import PrivacyPolicyPage from "./privacypolicy";

export const metadata: Metadata = {
    title: "Privacy Policy & Data Protection | Zoiko Digital",
    description:
        "Read Zoiko Digital privacy policy to learn how we collect, use, store, and protect your personal information while using our website and services.",
};

export default function(){
    return(
        <>
            <PrivacyPolicyPage/>
        </>
    )
}
