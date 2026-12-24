import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_URL ?? "https://www.gestion-park.fr";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL,                     lastModified: new Date("2025-06-01"), changeFrequency: "weekly",  priority: 1 },
    { url: `${SITE_URL}/tutoriel`,       lastModified: new Date("2025-04-01"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/tarifs`,         lastModified: new Date("2025-06-01"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/blog`,           lastModified: new Date("2025-05-01"), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${SITE_URL}/blog/gerer-ses-boxs-sans-excel`,             lastModified: new Date("2025-02-15"), changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/import-csv-bancaire-loyers`,            lastModified: new Date("2025-03-01"), changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/5-erreurs-gestion-box-stockage`,        lastModified: new Date("2025-03-15"), changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/revision-loyer-icc-irl-box-stockage`,   lastModified: new Date("2025-04-15"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/lp/gestion-box-stockage`, lastModified: new Date("2025-05-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/parrainage`,     lastModified: new Date("2025-04-01"), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/mentions-legales`, lastModified: new Date("2025-01-01"), changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/confidentialite`, lastModified: new Date("2025-01-01"), changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/cgu`,            lastModified: new Date("2025-06-01"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
