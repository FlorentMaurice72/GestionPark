import type { NextConfig } from "next";

// CSP : unsafe-inline requis pour Next.js (hydration inline scripts).
// Les directives les plus critiques sont object-src, base-uri, form-action,
// frame-ancestors — elles bloquent les injections même sans nonce strict.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://client.crisp.chat https://plausible.io",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' wss://client.relay.crisp.chat https://client.relay.crisp.chat https://plausible.io https://events.crisp.chat",
  "font-src 'self' data:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: CSP },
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
};

export default nextConfig;
