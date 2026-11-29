"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { envoyerEmailRelance, EmailNonConfigure } from "@/lib/email";

export interface CreerRelanceState {
  success: boolean;
  emailEnvoye?: boolean;
  error?: string;
}

export async function creerRelance(
  _prevState: CreerRelanceState,
  formData: FormData,
): Promise<CreerRelanceState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locationId = Number(formData.get("locationId"));
  const canal = formData.get("canal");
  const contenuTexte = formData.get("contenuTexte");

  if (!Number.isInteger(locationId) || locationId <= 0) {
    return { success: false, error: "Location invalide." };
  }
  if (canal !== "email" && canal !== "sms") {
    return { success: false, error: "Canal invalide." };
  }
  if (typeof contenuTexte !== "string" || !contenuTexte.trim()) {
    return { success: false, error: "Texte invalide." };
  }

  const location = await prisma.location.findFirst({
    where: { id: locationId, box: { bien: { utilisateurId: userId } } },
    include: { locataire: { select: { email: true } } },
  });
  if (!location) {
    return { success: false, error: "Location introuvable." };
  }

  let emailEnvoye = false;
  if (canal === "email" && location.locataire.email) {
    try {
      await envoyerEmailRelance(location.locataire.email, contenuTexte.trim());
      emailEnvoye = true;
    } catch (err) {
      if (err instanceof EmailNonConfigure) {
        emailEnvoye = false;
      } else {
        return { success: false, error: "Erreur lors de l'envoi de l'email." };
      }
    }
  }

  await prisma.relance.create({
    data: {
      locationId,
      dateEnvoi: new Date(),
      canal,
      contenuTexte: contenuTexte.trim(),
    },
  });

  revalidatePath("/loyers");
  return { success: true, emailEnvoye };
}

// ── Relance manuelle depuis la fiche locataire ─────────────────────────────

export interface RelanceManuellleState {
  success: boolean;
  error?: string;
  emailEnvoye?: boolean;
  niveau?: number;
}

const MOIS_FR_RELANCE = [
  "janvier","février","mars","avril","mai","juin",
  "juillet","août","septembre","octobre","novembre","décembre",
];

function corpsEmailNiveau(
  niveau: 1 | 2 | 3,
  prenom: string,
  nom: string,
  montant: number,
  moisLabel: string,
  annee: number,
  bailleurNom: string,
): string {
  if (niveau === 1) {
    return [
      `Loyer ${moisLabel} ${annee} — rappel`,
      "",
      `Bonjour ${prenom} ${nom},`,
      "",
      `Nous vous rappelons que votre loyer de ${montant}€ pour le mois de ${moisLabel} ${annee} n'a pas encore été réglé.`,
      "",
      "Merci de procéder au paiement dans les meilleurs délais.",
      "",
      bailleurNom,
    ].join("\n");
  }
  if (niveau === 2) {
    return [
      `2ème rappel — loyer ${moisLabel} ${annee} toujours impayé`,
      "",
      `Bonjour ${prenom} ${nom},`,
      "",
      `Malgré notre premier rappel, votre loyer de ${montant}€ pour le mois de ${moisLabel} ${annee} reste impayé.`,
      "",
      "Nous vous demandons de régulariser votre situation dans les 5 jours. Sans retour de votre part, nous serons contraints d'engager une procédure de recouvrement.",
      "",
      bailleurNom,
    ].join("\n");
  }
  return [
    `URGENT — loyer ${moisLabel} ${annee} impayé depuis 30 jours`,
    "",
    `Bonjour ${prenom} ${nom},`,
    "",
    `Votre loyer de ${montant}€ pour le mois de ${moisLabel} ${annee} est impayé depuis plus d'un mois.`,
    "",
    "Sans régularisation immédiate de votre situation dans les 72 heures, nous serons contraints d'engager une procédure de recouvrement contentieux.",
    "",
    bailleurNom,
  ].join("\n");
}

export async function declencherRelanceManuellement(
  _prev: RelanceManuellleState,
  formData: FormData,
): Promise<RelanceManuellleState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locationId = Number(formData.get("locationId"));
  if (!Number.isInteger(locationId) || locationId <= 0) {
    return { success: false, error: "Bail invalide." };
  }

  const location = await prisma.location.findFirst({
    where: { id: locationId, statut: "actif", box: { bien: { utilisateurId: userId } } },
    select: {
      id: true,
      locataireId: true,
      loyerActuel: true,
      locataire: { select: { nom: true, prenom: true, email: true } },
      box: {
        select: {
          bien: {
            select: {
              admin: { select: { email: true, nomBailleur: true } },
            },
          },
        },
      },
    },
  });
  if (!location) return { success: false, error: "Bail introuvable ou non autorisé." };

  const now = new Date();
  const mois = now.getMonth() + 1;
  const annee = now.getFullYear();
  const debutMois = new Date(annee, mois - 1, 1);

  const relancesCeMois = await prisma.relance.findMany({
    where: { locationId, canal: "email", dateEnvoi: { gte: debutMois } },
    select: { niveau: true },
  });

  const maxNiveauCeMois = relancesCeMois.length > 0
    ? Math.max(...relancesCeMois.map((r) => r.niveau))
    : 0;

  if (maxNiveauCeMois >= 3) {
    return { success: false, error: "Niveau maximum (N3) déjà atteint ce mois." };
  }

  const niveau = (maxNiveauCeMois + 1) as 1 | 2 | 3;
  const moisLabel = MOIS_FR_RELANCE[mois - 1];
  const montant = location.loyerActuel.toNumber();
  const admin = location.box.bien.admin;
  const bailleurNom = admin.nomBailleur ?? admin.email;
  const texte = corpsEmailNiveau(niveau, location.locataire.prenom, location.locataire.nom, montant, moisLabel, annee, bailleurNom);

  let emailEnvoye = false;
  if (location.locataire.email && location.locataire.email !== "-") {
    try {
      await envoyerEmailRelance(location.locataire.email, texte);
      emailEnvoye = true;
    } catch {
      // Email échoué — trace en base quand même
    }
  }

  await prisma.relance.create({
    data: { locationId, dateEnvoi: now, canal: "email", contenuTexte: texte, niveau },
  });

  revalidatePath(`/locataires/${location.locataireId}`);

  return { success: true, emailEnvoye, niveau };
}
