import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "driver.js/dist/driver.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

import { headers } from "next/headers";
import { Footer } from "@/components/Footer";
import { CrispChat } from "@/components/CrispChat";
import { CookieBanner } from "@/components/CookieBanner";
import { PlausibleAnalytics } from "@/components/PlausibleAnalytics";
import { ToastProvider } from "@/components/Toast";
import { SpotlightTour } from "./_components/SpotlightTour";
import { TourResumeBar } from "./_components/TourResumeBar";

const SITE_URL = process.env.NEXT_PUBLIC_URL ?? "https://www.gestion-park.fr";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GestionPark — Gestion locative de boxs, garages et parkings",
    template: "%s | GestionPark",
  },
  description:
    "Logiciel de gestion locative pour boxs, garages et parkings : suivi des loyers, relances et quittances automatiques. Essai gratuit 30 jours sans CB.",
  keywords: [
    "gestion box stockage",
    "application gestion box",
    "gestion locative box",
    "gestion garage",
    "gestion parking",
    "gestion locative garage",
    "gestion locative parking",
    "suivi loyers box",
    "import csv bancaire",
    "quittance box stockage",
  ],
  authors: [{ name: "GestionPark" }],
  creator: "GestionPark",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: SITE_URL,
    siteName: "GestionPark",
    title: "GestionPark — Gestion locative de boxs, garages et parkings",
    description:
      "Boxs, garages, parkings : loyers, locataires et relances depuis un seul tableau de bord. Sans agence, sans Excel.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "GestionPark — Gestion locative de boxs, garages et parkings" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "GestionPark — Gestion locative de boxs, garages et parkings",
    description: "Boxs, garages, parkings : loyers, locataires et relances depuis un seul tableau de bord. Sans agence, sans Excel.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: SITE_URL },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="fr"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TourResumeBar />
        <ToastProvider>
          <div className="flex-1">{children}</div>
        </ToastProvider>
        <SpotlightTour />
        <Footer />
        <CrispChat nonce={nonce} />
        <CookieBanner />
        <PlausibleAnalytics nonce={nonce} />
      </body>
    </html>
  );
}
