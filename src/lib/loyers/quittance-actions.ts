"use server";
import React from "react";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { envoyerEmailQuittance, EmailNonConfigure } from "@/lib/email";
import { QuittanceDocument } from "@/lib/pdf/QuittanceDocument";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { renderToBuffer } = require("@react-pdf/renderer") as { renderToBuffer: (el: unknown) => Promise<Buffer> };

const MOIS_LABELS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

export interface EnvoyerQuittanceState {
  success: boolean;
  error?: string;
  emailEnvoye?: boolean;
}

export async function envoyerQuittanceManuellement(
  _prev: EnvoyerQuittanceState,
  formData: FormData,
): Promise<EnvoyerQuittanceState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locationId = Number(formData.get("locationId"));
  const mois = Number(formData.get("mois"));
  const annee = Number(formData.get("annee"));

  if (!locationId || !mois || !annee) return { success: false, error: "Paramètres invalides." };

  const location = await prisma.location.findFirst({
    where: { id: locationId, box: { bien: { utilisateurId: userId } } },
    include: {
      locataire: true,
      box: { include: { bien: { include: { admin: { select: { email: true, nomBailleur: true, adresseBailleur: true } } } } } },
      paiements: { where: { mois, annee } },
    },
  });

  if (!location) return { success: false, error: "Location introuvable." };
  if (!location.locataire.email) return { success: false, error: "Le locataire n'a pas d'email." };
  if (location.paiements.length === 0) {
    return { success: false, error: `Aucun paiement enregistré pour ${MOIS_LABELS[mois - 1]} ${annee}.` };
  }

  const admin = location.box.bien.admin;
  const montantRecu = location.paiements.reduce((s, p) => s + p.montant.toNumber(), 0);
  const datePaiementRaw = location.paiements[0]?.datePaiement;
  const dateEncaissement = datePaiementRaw
    ? new Date(datePaiementRaw).toLocaleDateString("fr-FR")
    : "—";

  try {
    const element = React.createElement(QuittanceDocument, {
      locataireNom: location.locataire.nom,
      locatairePrenom: location.locataire.prenom,
      locataireAdresse: location.locataire.adresse,
      locataireVille: location.locataire.ville,
      locataireCodePostal: location.locataire.codePostal,
      bienNom: location.box.bien.nom,
      boxNumero: location.box.numero,
      mois,
      annee,
      loyerActuel: location.loyerActuel.toNumber(),
      depotGarantie: location.depotGarantie.toNumber(),
      montantRecu,
      dateEncaissement,
      bailleurEmail: admin.email,
      bailleurNom: admin.nomBailleur ?? null,
      bailleurAdresse: admin.adresseBailleur ?? null,
    });

    const pdfBuffer = await renderToBuffer(element);
    const filename = `quittance-${location.locataire.nom.toLowerCase()}-${mois}-${annee}.pdf`;

    await envoyerEmailQuittance(location.locataire.email, {
      locataireNom: `${location.locataire.prenom} ${location.locataire.nom}`,
      mois,
      annee,
      pdfBuffer,
      filename,
      bailleurNom: admin.nomBailleur,
      bailleurEmail: admin.email,
    });

    await prisma.relance.create({
      data: {
        locationId,
        dateEnvoi: new Date(),
        canal: "quittance",
        contenuTexte: `Quittance — ${MOIS_LABELS[mois - 1]} ${annee}`,
        niveau: 1,
      },
    });

    revalidatePath(`/locataires/${location.locataireId}`);
    return { success: true, emailEnvoye: true };
  } catch (err) {
    if (err instanceof EmailNonConfigure) return { success: true, emailEnvoye: false };
    return { success: false, error: "Erreur lors de l'envoi." };
  }
}
