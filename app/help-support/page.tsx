import { Metadata } from "next";
import HelpCenter from "../resources/help-center/HelpCenter";

export const metadata: Metadata = {
    title: "Customer Help & Support Center | Zoiko Digital",
    description:
        "Visit Zoiko Digital help & support center for customer assistance, useful resources, and quick solutions to help you find answers and resolve challenges.",
};

export default function(){
  return(
    <HelpCenter/>
  )
}
