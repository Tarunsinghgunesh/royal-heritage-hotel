import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { HospitalityProvider } from "@/context/HospitalityContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Royal Heritage — 5-Star Palace Hotel & Fine-Dining Ecosystem",
  description:
    "Ultra-luxury multi-page 5-star hotel & fine-dining ecosystem with digital room PIN keys, live running folio, and Hindi female voice staff command center.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable} dark`}>
      <body className="font-sans antialiased selection:bg-gold/30 selection:text-champagne min-h-screen flex flex-col">
        <HospitalityProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </HospitalityProvider>
      </body>
    </html>
  );
}
