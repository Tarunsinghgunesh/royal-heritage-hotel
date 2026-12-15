import type { Metadata, Viewport } from "next";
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
  title: "The Grand Barso — 3D AI-View Hospitality & TapServe PWA",
  description:
    "Installable PWA for The Grand Barso with Cross-Device Supabase Realtime Sync, 3D AI View, Automated PDF Invoice Emailing, and 5 Live Role Panels.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TapServe Barso",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192x192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0C1220",
  width: "device-width",
  initialScale: 1,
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
