import { Metadata } from "next";
import NewsAndMedia from "./news";

export const metadata: Metadata = {
    title: "Latest News & Media Updates | Zoiko Digital",
    description:
        "Stay updated with Zoiko Digital news, media coverage, industry insights, and technology trends shaping the future of digital transformation worldwide.",
};

export default function(){
  return(
    <NewsAndMedia/>
  )
}
