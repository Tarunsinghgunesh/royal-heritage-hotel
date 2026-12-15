import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { HospitalityProvider } from "@/context/HospitalityContext";
import { TapServeProvider } from "@/context/TapServeContext";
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
  title: "The Grand Barso — 3D AI-View Hospitality & TapServe Ecosystem",
  description:
    "Luxury 5-Star Rajasthani Heritage Hotel & TapServe Smart Ordering Web App with 3D AI View, real-time multi-tab sync, voice alerts, and live QR studio.",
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
          <TapServeProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </TapServeProvider>
        </HospitalityProvider>
      </body>
    </html>
  );
}
