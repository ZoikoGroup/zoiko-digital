import type { Metadata } from "next";
import Header from "./components/Header";
import Footer from "./components/Footer";
import AssistantLauncher from "./components/assistant/AssistantLauncher";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zoiko Digital",
  description: "Zoiko Digital Website",
  icons: {
    icon:"/images/icon.png"
  },
  verification: {
    google: "9ZTWSyx_YD2qsvcRWXE_NqfpcxrOG16uy_iBdZhV068",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
     <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        {/*  HEADER */}
        <Header/>

        {/* PAGE CONTENT */}
        <main className="flex-1">{children}</main>

        {/* FOOTER */}
       <Footer/>

        <AssistantLauncher />
      </body>    
      </html>
  );
}
