import { Metadata } from "next";
import ZoikoTrustCenter from "./trust";

export const metadata: Metadata = {
    title: "Trust Center Data Security & Privacy | Zoiko Digital",
    description:
        "Discover Zoiko Digital trust center data security & privacy approach, featuring transparent security practices, privacy policies & customer data protection.",
};

export default function (){
    return (
        <ZoikoTrustCenter/>
    )
}
