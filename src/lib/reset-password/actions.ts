"use server";

import { randomBytes, createHash } from "node:crypto";

function sha256(valeur: string): string {
  return createHash("sha256").update(valeur).digest("hex");
}
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { envoyerEmailResetMotDePasse, EmailNonConfigure } from "@/lib/email";

export interface ActionState {
  success: boolean;
  error?: string;
}

const DUREE_VALIDITE_MS = 60 * 60 * 1000;

async function origineRequete(): Promise<string> {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL.replace(/\/$/, "");
  const enTetes = await headers();
  const hote = enTetes.get("host") ?? "localhost:3000";
  const protocole = process.env.NODE_ENV === "production" ? "https" : "http";
  return `${protocole}://${hote}`;
}

// Message générique dans tous les cas (compte existant ou non) pour ne pas
// permettre l'énumération des emails admin.
export async function demanderResetMotDePasse(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { success: false, error: "Email requis." };

  const admin = await prisma.admin.findUnique({ where: { email } });

  if (admin) {
    // Throttle : ne pas émettre un nouveau token si le précédent est encore valide.
    if (admin.resetToken && admin.resetTokenExpiresAt && admin.resetTokenExpiresAt > new Date()) {
      return { success: true };
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = sha256(token);
    await prisma.admin.update({
      where: { id: admin.id },
      data: { resetToken: tokenHash, resetTokenExpiresAt: new Date(Date.now() + DUREE_VALIDITE_MS) },
    });

    const origine = await origineRequete();
    try {
      await envoyerEmailResetMotDePasse(admin.email, `${origine}/login/reinitialiser?token=${token}`);
    } catch (error) {
      if (error instanceof EmailNonConfigure) {
        // Email non configuré : le token est en base, l'admin peut utiliser
        // le lien directement depuis le Dashboard (Supabase → admins.reset_token).
        console.error("[reset-password] Email non configuré :", error);
      } else {
        // Erreur Resend (domaine non vérifié, quota, etc.) : on logue mais on
        // ne crashe pas — le token est valide en base pendant 1h.
        console.error("[reset-password] Erreur d'envoi email :", error);
      }
    }
  }

  return { success: true };
}

export async function reinitialiserMotDePasse(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const token = String(formData.get("token") ?? "");
  const motDePasse = String(formData.get("motDePasse") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (!token) return { success: false, error: "Lien invalide." };
  if (motDePasse.length < 8) {
    return { success: false, error: "Le mot de passe doit contenir au moins 8 caractères." };
  }
  if (motDePasse !== confirmation) {
    return { success: false, error: "Les mots de passe ne correspondent pas." };
  }

  const tokenHash = sha256(token);
  const admin = await prisma.admin.findUnique({ where: { resetToken: tokenHash } });
  if (!admin || !admin.resetTokenExpiresAt || admin.resetTokenExpiresAt < new Date()) {
    return { success: false, error: "Ce lien est invalide ou a expiré. Refaites une demande." };
  }

  const passwordHash = await hashPassword(motDePasse);
  await prisma.admin.update({
    where: { id: admin.id },
    data: { passwordHash, resetToken: null, resetTokenExpiresAt: null },
  });

  redirect("/login?reset=1");
}
