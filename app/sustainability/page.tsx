import { Metadata } from "next";
import ZoikoSustainabilityPage from "./sustainability";

export const metadata: Metadata = {
    title: "Sustainability & ESG Leadership | Zoiko Digital",
    description:
        "Discover Zoiko Digital sustainability initiatives, ESG governance, responsible AI, renewable energy goals & commitment to building a greener digital future.",
};

export default function(){
  return(
    <ZoikoSustainabilityPage/>
  )
}
