"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { prorataNullable, type ModeProrata } from "@/lib/locations/calculs";
import { envoyerEmailBienvenueLocataire, EmailNonConfigure } from "@/lib/email";

export interface ExpressActionState {
  success: boolean;
  error?: string;
  locataireId?: number;
  emailEnvoye?: boolean;
  emailErreur?: string;
}

function bool(formData: FormData, key: string, def = false): boolean {
  const v = formData.get(key);
  if (v === null) return def;
  return v === "true" || v === "1";
}

export async function creerLocationExpress(
  _prevState: ExpressActionState,
  formData: FormData,
): Promise<ExpressActionState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  // ── Locataire ──────────────────────────────────────────────────────────────
  const locataireIdRaw = formData.get("locataireId");
  const locataireExistantId = locataireIdRaw ? Number(locataireIdRaw) : null;

  const nomNouv = String(formData.get("nom") ?? "").trim();
  const prenomNouv = String(formData.get("prenom") ?? "").trim();
  const societeNouv = String(formData.get("societe") ?? "").trim() || null;
  const emailNouv = String(formData.get("email") ?? "").trim() || "-";
  const telNouv = String(formData.get("telephone") ?? "").trim() || "-";

  if (!locataireExistantId) {
    if (!nomNouv) return { success: false, error: "Nom du locataire requis." };
    if (!prenomNouv) return { success: false, error: "Prénom du locataire requis." };
  }

  // ── Lots ───────────────────────────────────────────────────────────────────
  const boxIds = formData.getAll("boxId").map(Number).filter((id) => Number.isInteger(id) && id > 0);
  if (boxIds.length === 0) return { success: false, error: "Sélectionnez au moins un lot." };

  const loyersRaw = formData.getAll("loyer").map((v) => Number(String(v)));
  if (loyersRaw.length !== boxIds.length || loyersRaw.some((l) => !Number.isFinite(l) || l <= 0)) {
    return { success: false, error: "Loyer invalide pour un ou plusieurs lots." };
  }

  // ── Dates & financier ──────────────────────────────────────────────────────
  const dateEntreeStr = String(formData.get("dateEntree") ?? "").trim();
  if (!dateEntreeStr) return { success: false, error: "Date d'entrée requise." };
  const dateEntree = new Date(dateEntreeStr);
  if (isNaN(dateEntree.getTime())) return { success: false, error: "Date d'entrée invalide." };

  const modeProrata = (formData.get("modeProrata") ?? "calcule") as ModeProrata;
  if (!["calcule", "mois_complet", "offert"].includes(modeProrata)) {
    return { success: false, error: "Mode prorata invalide." };
  }

  const depotGarantie = Number(formData.get("depotGarantie"));
  if (!Number.isFinite(depotGarantie) || depotGarantie < 0) {
    return { success: false, error: "Dépôt de garantie invalide." };
  }

  const codeAcces = String(formData.get("codeAcces") ?? "").trim() || null;
  const numeroBadge = String(formData.get("numeroBadge") ?? "").trim() || null;

  const typeBail = String(formData.get("typeBail") ?? "bail_box") || "bail_box";
  const termeLoyerType = String(formData.get("termeLoyerType") ?? "a_echoir") || "a_echoir";
  const moyenPaiement = String(formData.get("moyenPaiement") ?? "virement") || "virement";
  const renouvellementAuto = bool(formData, "renouvellementAuto", true);
  const relanceActive = bool(formData, "relanceActive", true);
  const avisLoyerAuto = bool(formData, "avisLoyerAuto", true);
  const quittanceAuto = bool(formData, "quittanceAuto", true);
  const envoyerEmail = bool(formData, "envoyerEmail", false);

  // ── Vérification ownership + vacance des boxes ─────────────────────────────
  const boxes = await prisma.box.findMany({
    where: { id: { in: boxIds } },
    include: { bien: { select: { utilisateurId: true, nom: true, adresseComplete: true } } },
  });
  if (boxes.length !== boxIds.length) {
    return { success: false, error: "Un ou plusieurs lots introuvables." };
  }
  if (boxes.some((b) => b.bien.utilisateurId !== userId)) {
    return { success: false, error: "Lot non autorisé." };
  }
  const boxOccupe = boxes.find((b) => b.statut !== "vacant");
  if (boxOccupe) {
    return { success: false, error: `Le lot ${boxOccupe.numero} n'est plus disponible.` };
  }

  // ── Transaction ─────────────────────────────────────────────────────────────
  const groupeBailId = crypto.randomUUID();

  const locataire = await prisma.$transaction(async (tx) => {
    let loc;

    if (locataireExistantId) {
      loc = await tx.locataire.findFirst({ where: { id: locataireExistantId, utilisateurId: userId } });
      if (!loc) throw new Error("Locataire introuvable.");
    } else {
      loc = await tx.locataire.create({
        data: {
          nom: nomNouv,
          prenom: prenomNouv,
          societe: societeNouv,
          association: null,
          email: emailNouv,
          telephone: telNouv,
          adresse: "-",
          ville: "-",
          codePostal: "-",
          utilisateurId: userId,
        },
      });
    }

    for (let i = 0; i < boxIds.length; i++) {
      const boxId = boxIds[i];
      const loyer = loyersRaw[i];
      const prorata = prorataNullable(loyer, dateEntree, modeProrata);

      await tx.location.create({
        data: {
          boxId,
          locataireId: loc.id,
          dateEntree,
          loyerActuel: loyer,
          depotGarantie,
          prorataPremierMois: prorata,
          codeAcces,
          numeroBadge,
          groupeBailId,
          typeBail,
          termeLoyerType,
          moyenPaiement,
          renouvellementAuto,
          relanceActive,
          avisLoyerAuto,
          quittanceAuto,
        },
      });
      await tx.box.update({ where: { id: boxId }, data: { statut: "loué" } });
    }

    return loc;
  });

  revalidatePath("/locataires");
  revalidatePath("/loyers");
  revalidatePath("/biens");

  // ── Email bienvenue non-bloquant ────────────────────────────────────────────
  let emailEnvoye = false;
  let emailErreur: string | undefined;

  if (envoyerEmail && locataire.email !== "-") {
    try {
      const admin = await prisma.admin.findUnique({
        where: { id: userId },
        select: { email: true, nomBailleur: true },
      });
      const loyerTotal = loyersRaw.reduce((s, l) => s + l, 0);
      const boxNumeros = boxes
        .filter((b) => boxIds.includes(b.id))
        .map((b) => b.numero);

      let pdfBuffers: { filename: string; content: Buffer }[] = [];
      try {
        const { renderToBuffer } = require("@react-pdf/renderer") as typeof import("@react-pdf/renderer");
        const React = require("react") as typeof import("react");
        const { BailDocument } = require("@/lib/pdf/BailDocument") as typeof import("@/lib/pdf/BailDocument");

        for (let i = 0; i < boxes.length; i++) {
          const box = boxes[i];
          const loyer = loyersRaw[i];
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const bailElement = React.createElement(BailDocument as any, {
            bailleurNom: admin?.nomBailleur ?? admin?.email ?? "",
            bailleurAdresse: null,
            bailleurEmail: admin?.email ?? "",
            locataireNom: locataire.nom,
            locatairePrenom: locataire.prenom,
            locataireSociete: locataire.societe,
            locataireAdresse: locataire.adresse,
            locataireVille: locataire.ville,
            locataireCodePostal: locataire.codePostal,
            bienNom: box.bien.nom,
            bienAdresse: box.bien.adresseComplete,
            boxNumero: box.numero,
            boxSuperficie: Number(box.superficie),
            typeBail,
            dateEntree,
            loyerActuel: loyer,
            termeLoyerType,
            moyenPaiement,
            depotGarantie,
            renouvellementAuto,
            indiceRevision: "ICC",
            dateRevisionIRL: null,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          }) as any;
          const buffer = await renderToBuffer(bailElement);
          pdfBuffers.push({
            filename: `bail-${locataire.nom.toLowerCase()}-box${box.numero}.pdf`,
            content: buffer as Buffer,
          });
        }
      } catch {
        // PDF generation failed; send email without attachment
        pdfBuffers = [];
      }

      await envoyerEmailBienvenueLocataire(locataire.email, {
        locataireNom: locataire.nom,
        locatairePrenom: locataire.prenom,
        bienNom: boxes[0]?.bien.nom ?? "",
        boxNumeros,
        dateEntree,
        loyerTotal,
        bailleurNom: admin?.nomBailleur ?? null,
        bailleurEmail: admin?.email ?? "",
        pdfBuffers,
      });
      emailEnvoye = true;
    } catch (err) {
      emailErreur = err instanceof EmailNonConfigure
        ? "RESEND_API_KEY non configurée."
        : "Erreur lors de l'envoi de l'email.";
    }
  }

  redirect(`/locataires/${locataire.id}`);
}
