import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

// Routes accessibles sans abonnement actif (auth requise mais pas d'abo).
// "/" est inclus : la page d'accueil gère elle-même l'affichage (landing ou
// dashboard) et doit rester accessible après Stripe (?abonnement=actif) et
// depuis le bouton "Retour à l'accueil" de la page /abonnement.
const ROUTES_LIBRES = ["/", "/abonnement", "/login", "/signup", "/admin"];
// Routes publiques (pas d'auth du tout).
const ROUTES_PUBLIQUES = ["/login", "/signup", "/api/auth", "/api/stripe/webhook", "/api/universign/webhook", "/api/banque/callback", "/videos", "/mentions-legales", "/confidentialite", "/cgu", "/abonnement", "/tarifs", "/blog", "/parrainage", "/guide", "/tutoriel", "/demo", "/lp"];

export default auth(async function middleware(req: NextRequest & { auth: unknown }) {
  const nonce = btoa(crypto.randomUUID());
  const csp = [
    `default-src 'self'`,
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https:`,
    `connect-src 'self' wss://client.relay.crisp.chat https://client.relay.crisp.chat https://plausible.io https://events.crisp.chat`,
    `font-src 'self' data:`,
    `frame-src 'none'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    `upgrade-insecure-requests`,
  ].join("; ");

  function nextWithNonce(): NextResponse {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.headers.set("Content-Security-Policy", csp);
    return res;
  }

  function withCsp(res: NextResponse): NextResponse {
    res.headers.set("Content-Security-Policy", csp);
    return res;
  }

  const { pathname } = req.nextUrl;

  // Laisse passer les routes entièrement publiques.
  if (ROUTES_PUBLIQUES.some((r) => pathname.startsWith(r))) {
    return nextWithNonce();
  }

  // Laisse passer les assets Next.js.
  if (pathname.startsWith("/_next") || pathname.startsWith("/favicon")) {
    return NextResponse.next();
  }

  const session = (req as { auth?: { user?: { id?: string } } }).auth;
  if (!session?.user?.id) {
    // Pas connecté : page / → landing (géré dans page.tsx), autres → login.
    if (pathname === "/") return nextWithNonce();
    return withCsp(NextResponse.redirect(new URL("/login", req.url)));
  }

  // Routes libres (abonnement non requis).
  if (ROUTES_LIBRES.some((r) => pathname.startsWith(r))) {
    return nextWithNonce();
  }

  // Vérifie l'abonnement depuis le JWT (pas de requête DB).
  const user = (session as { user?: { subscriptionStatus?: string; trialEndsAt?: string | null } }).user;
  const subscriptionStatus = user?.subscriptionStatus;
  const trialEndsAt = user?.trialEndsAt;

  const trialActif =
    subscriptionStatus === "trialing" && trialEndsAt
      ? new Date(trialEndsAt) > new Date()
      : false;
  const abonnementActif = subscriptionStatus === "active" || trialActif;

  if (!abonnementActif) {
    return withCsp(NextResponse.redirect(new URL("/abonnement", req.url)));
  }

  return nextWithNonce();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
