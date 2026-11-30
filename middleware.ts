import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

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
  "/api/stripe/webhook",
];

// Pages accessibles une fois connecté, même sans abonnement actif
const SUBSCRIPTION_EXEMPT_PREFIXES = [
  "/abonnement",
  "/profil",
  "/api/",
];

export default auth(function middleware(req) {
  const { nextUrl } = req;
  const session = req.auth;
  const pathname = nextUrl.pathname;

  // Landing page et pages publiques : toujours accessibles
  if (pathname === "/") return;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return;

  // Non connecté → page de connexion
  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Routes exemptées du contrôle d'abonnement (facturation, Stripe, profil)
  if (SUBSCRIPTION_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p))) return;

  // Compte démo → toujours autorisé
  if (session.user.email === "demo@gestionpark.fr") return;

  // Vérification de l'abonnement depuis le token JWT
  const status = session.user.subscriptionStatus as string | undefined;
  const trialEndsAt = session.user.trialEndsAt as string | null | undefined;

  if (status === "active") return;
  if (status === "trial" && trialEndsAt && new Date(trialEndsAt) > new Date()) return;

  // Essai expiré ou abonnement inactif → page d'abonnement
  return NextResponse.redirect(new URL("/abonnement", nextUrl));
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
