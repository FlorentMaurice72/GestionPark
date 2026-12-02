import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

// Pages publiques : accessibles sans connexion
const PUBLIC_PREFIXES = [
  "/login",
  "/signup",
  "/demo",
  "/blog",
  "/tarifs",
  "/cgu",
  "/confidentialite",
  "/mentions-legales",
  "/lp",
  "/parrainage",
  "/tutoriel",
  "/guide",
  "/api/stripe/webhook",
];

// Pages accessibles une fois connecté, même sans abonnement actif
const SUBSCRIPTION_EXEMPT_PREFIXES = [
  "/abonnement",
  "/profil",
  "/api/",
];

export async function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;

  // Landing page et pages publiques : toujours accessibles
  if (pathname === "/") return NextResponse.next();
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return NextResponse.next();

  // Lecture du JWT (edge-compatible, sans Prisma)
  const token = await getToken({ req, secret: process.env.AUTH_SECRET });

  // Non connecté → page de connexion
  if (!token) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Routes exemptées du contrôle d'abonnement (facturation, Stripe, profil)
  if (SUBSCRIPTION_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p))) return NextResponse.next();

  // Compte démo → toujours autorisé
  if (token.email === "demo@gestionpark.fr") return NextResponse.next();

  // Vérification de l'abonnement depuis le token JWT
  const status = token.subscriptionStatus as string | undefined;
  const trialEndsAt = token.trialEndsAt as string | null | undefined;

  if (status === "active") return NextResponse.next();
  // "trial" = défaut Prisma sans Stripe, "trialing" = status Stripe pendant l'essai
  if ((status === "trial" || status === "trialing") && trialEndsAt && new Date(trialEndsAt) > new Date()) {
    return NextResponse.next();
  }

  // Essai expiré ou abonnement inactif → page d'abonnement
  return NextResponse.redirect(new URL("/abonnement", nextUrl));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
