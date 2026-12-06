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

const SITE_URL = process.env.NEXT_PUBLIC_URL ?? "https://gestionpark.fr";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GestionPark — Application de gestion de boxs de stockage",
    template: "%s | GestionPark",
  },
  description:
    "GestionPark simplifie la gestion locative de vos boxs de stockage : suivi des paiements, import CSV bancaire, relances automatiques, quittances PDF et tableau de bord multi-biens.",
  keywords: [
    "gestion box stockage",
    "application gestion box",
    "gestion locative box",
    "application garde-meuble",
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
    title: "GestionPark — Gérez vos boxs de stockage en toute autonomie",
    description:
      "Suivi des locations, paiements et locataires depuis un seul tableau de bord. Sans agence, sans Excel.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "GestionPark — Application de gestion de boxs de stockage" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "GestionPark — Application de gestion de boxs de stockage",
    description: "Suivi des loyers, import CSV bancaire, relances automatiques. Essai gratuit 30 jours.",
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
