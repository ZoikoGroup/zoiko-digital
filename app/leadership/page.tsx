import { Metadata } from "next";
import LeadershipPage from "./leader";

export const metadata: Metadata = {
    title: "Global Leadership Team & Vision | Zoiko Digital",
    description:
        "Meet Zoiko Digital global leadership team driving innovation, technology, fintech, and governance with expertise, integrity, and a vision for growth.",
};

export default function(){
  return(
    <LeadershipPage/>
  )
}
