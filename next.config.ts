import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "pg"],
  transpilePackages: ["@react-pdf/renderer"],
  outputFileTracingIncludes: {
    "/api/quittance/[locationId]/[mois]/[annee]": ["./src/lib/pdf/fonts/**"],
    "/api/bail/[locationId]": ["./src/lib/pdf/fonts/**"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "gestion-park.fr" }],
        destination: "https://www.gestion-park.fr/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "gestionpark.fr" }],
        destination: "https://www.gestion-park.fr/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.gestionpark.fr" }],
        destination: "https://www.gestion-park.fr/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
