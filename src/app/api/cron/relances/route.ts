import { prisma } from "@/lib/prisma";
import { envoyerEmailRelance } from "@/lib/email";
import { getLocationIdsPayees } from "@/lib/impayes";

const SEUILS = [
  { niveau: 1, jourMin: 5 },
  { niveau: 2, jourMin: 15 },
  { niveau: 3, jourMin: 30 },
] as const;

function corpsEmail(niveau: 1 | 2 | 3, prenom: string, nom: string, montant: number, moisLabel: string, annee: number, bailleurNom: string): string {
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

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const mois = now.getUTCMonth() + 1;
  const annee = now.getUTCFullYear();
  const jourDuMois = now.getUTCDate();
  const debutMois = new Date(Date.UTC(annee, mois - 1, 1));
  const moisLabel = now.toLocaleString("fr-FR", { month: "long" });

  const locations = await prisma.location.findMany({
    where: { statut: "actif", relanceActive: true },
    include: {
      locataire: { select: { email: true, nom: true, prenom: true } },
      box: {
        select: {
          numero: true,
          bien: {
            select: {
              nom: true,
              admin: {
                select: { email: true, nomBailleur: true, subscriptionStatus: true, trialEndsAt: true },
              },
            },
          },
        },
      },
    },
  });

  const locationIds = locations.map((l) => l.id);
  const [locationIdsPayees, relancesCeMois] = await Promise.all([
    getLocationIdsPayees(mois, annee, locationIds),
    prisma.relance.findMany({
      where: { canal: "email", dateEnvoi: { gte: debutMois }, locationId: { in: locationIds } },
      select: { locationId: true, niveau: true },
    }),
  ]);

  // Indexer les niveaux envoyés ce mois par locationId
  const niveauxEnvoyes = new Map<number, Set<number>>();
  for (const r of relancesCeMois) {
    if (!niveauxEnvoyes.has(r.locationId)) niveauxEnvoyes.set(r.locationId, new Set());
    niveauxEnvoyes.get(r.locationId)!.add(r.niveau);
  }

  let sent = 0;
  let skipped = 0;
  let errors = 0;

  for (const loc of locations) {
    const admin = loc.box.bien.admin;
    const enEssai = admin.subscriptionStatus === "trialing" || admin.subscriptionStatus === "trial";
    const trialActif = enEssai && admin.trialEndsAt ? new Date(admin.trialEndsAt) > now : false;
    const abonnementActif = admin.subscriptionStatus === "active" || trialActif;
    if (!abonnementActif) { skipped++; continue; }

    if (locationIdsPayees.has(loc.id)) { skipped++; continue; }

    const niveaux = niveauxEnvoyes.get(loc.id) ?? new Set<number>();

    // Déterminer le prochain niveau à envoyer
    let niveauAEnvoyer: 1 | 2 | 3 | null = null;
    for (const { niveau, jourMin } of SEUILS) {
      if (jourDuMois >= jourMin && !niveaux.has(niveau)) {
        // Niveau 2 et 3 nécessitent le niveau précédent
        if (niveau === 1 || niveaux.has(niveau - 1)) {
          niveauAEnvoyer = niveau;
          break;
        }
      }
    }

    if (!niveauAEnvoyer) { skipped++; continue; }

    const montant = loc.loyerActuel.toNumber();
    const prenom = loc.locataire.prenom;
    const nom = loc.locataire.nom;
    const bailleurNom = admin.nomBailleur ?? admin.email;
    const texte = corpsEmail(niveauAEnvoyer, prenom, nom, montant, moisLabel, annee, bailleurNom);

    try {
      await envoyerEmailRelance(loc.locataire.email, texte);
      await prisma.relance.create({
        data: { locationId: loc.id, dateEnvoi: new Date(), canal: "email", contenuTexte: texte, niveau: niveauAEnvoyer },
      });
      sent++;
    } catch {
      errors++;
    }
  }

  return Response.json({ sent, skipped, errors });
}
