import { Metadata } from "next";
import CareersPage from "./carrer";

export const metadata: Metadata = {
    title: "Global Careers & Opportunities | Zoiko Digital",
    description:
        "Explore careers at Zoiko Digital and join a global team creating AI, fintech, and cloud solutions that shape industries and communities worldwide.",
};

export default function(){
  return(
    <CareersPage/>
  )
}
