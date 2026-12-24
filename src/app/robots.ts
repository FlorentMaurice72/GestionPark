import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_URL ?? "https://www.gestion-park.fr";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/profil", "/biens", "/locataires", "/finances", "/loyers", "/alertes", "/login", "/signup", "/abonnement"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
