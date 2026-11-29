import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { verifierRateLimit, enregistrerTentative, TropDeTentatives } from "@/lib/login-rate-limit";
import { authConfig } from "@/lib/auth.config";

const UNE_HEURE_MS = 60 * 60 * 1000;

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      authorize: async (credentials) => {
        try {
          const email = credentials?.email;
          const password = credentials?.password;

          if (typeof email !== "string" || typeof password !== "string") return null;

          const emailNormalise = email.toLowerCase().trim();
          await verifierRateLimit(emailNormalise);

          const admin = await prisma.admin.findUnique({ where: { email: emailNormalise } });
          if (!admin) {
            await enregistrerTentative(emailNormalise, false);
            return null;
          }

          const isValid = await verifyPassword(password, admin.passwordHash);
          if (!isValid) {
            await enregistrerTentative(emailNormalise, false);
            return null;
          }

          await enregistrerTentative(emailNormalise, true);
          return {
            id: String(admin.id),
            email: admin.email,
            subscriptionStatus: admin.subscriptionStatus,
            trialEndsAt: admin.trialEndsAt?.toISOString() ?? null,
          };
        } catch (error) {
          if (error instanceof TropDeTentatives) throw error;
          console.error("[auth] Erreur inattendue dans authorize :", error);
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    // Recopie les champs custom au login (identique à authConfig)
    // + rafraîchit subscriptionStatus depuis la DB toutes les heures
    // pour que les changements de plan Stripe soient visibles sans re-login.
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.subscriptionStatus = user.subscriptionStatus;
        token.trialEndsAt = user.trialEndsAt;
        token.subscriptionCheckedAt = Date.now();
        return token;
      }
      const checkedAt = (token.subscriptionCheckedAt as number | undefined) ?? 0;
      if (token.id && Date.now() - checkedAt > UNE_HEURE_MS) {
        try {
          const admin = await prisma.admin.findUnique({
            where: { id: parseInt(token.id as string) },
            select: { subscriptionStatus: true, trialEndsAt: true },
          });
          if (admin) {
            token.subscriptionStatus = admin.subscriptionStatus;
            token.trialEndsAt = admin.trialEndsAt?.toISOString() ?? null;
            token.subscriptionCheckedAt = Date.now();
          }
        } catch {
          // En cas d'erreur DB, on conserve les données du token existant
        }
      }
      return token;
    },
    session: authConfig.callbacks!.session!,
  },
});
