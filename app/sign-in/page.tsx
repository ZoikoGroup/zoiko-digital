import type { Metadata } from "next";
import { IBM_Plex_Sans, Manrope, Poppins } from "next/font/google";
import SignInClient from "./components/SignInClient";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-sans",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-manrope",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Sign In | Zoiko Digital",
  description: "Access your zoiko digital account securely.",
};

export default function SignInPage() {
  return (
    <div
      className={`${ibmPlexSans.variable} ${manrope.variable} ${poppins.variable}`}
    >
      <SignInClient />
    </div>
  );
}
