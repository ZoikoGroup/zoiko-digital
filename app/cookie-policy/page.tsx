import { Metadata } from "next";
import CookiePolicy from "./cookie-policy";

export const metadata: Metadata = {
    title: "Cookie Policy & Consent Management | Zoiko Digital",
    description:
        "Learn Zoiko Digital cookie policy to learn how we use cookies, pixels, and tracking technologies while giving you control over your consent preferences.",
};

export default function(){
    return(
        <>
          <CookiePolicy/>
        </>
    )
}
