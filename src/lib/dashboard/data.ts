import { prisma } from "@/lib/prisma";
import { getBiensPageData } from "@/lib/biens/data";
import { getLoyersPageData } from "@/lib/loyers/data";
import { cleMois } from "@/lib/paiements";
import { calculerHistorique12Mois, type PointHistorique } from "./calculs";
import { getRentabiliteParBien, type RentabiliteItem } from "./rentabilite";

export interface KPIOccupation {
  tauxOccupation: number | null;
  boxesLoues: number;
  boxesTotal: number;
}

export interface DernierImport {
  date: Date;
  mois: number;
  annee: number;
}

export type PrioriteNotification = "haute" | "moyenne";

export interface Notification {
  type: "impayes" | "non_identifiees";
  priorite: PrioriteNotification;
  message: string;
  lien: string;
}

export interface LigneImpaye {
  locationId: number;
  boxNumero: string;
  locataireNom: string;
  locatairePrenom: string;
  loyerActuel: number;
  montantRecu: number;
  statut: string;
}

export interface Tendance {
  deltaAbsolu: number;
  formatee: string;
  augmentationEstBonne: boolean;
}

export interface DashboardPageData {
  aujourdHui: Date;
  mois: number;
  annee: number;
  kpiOccupation: KPIOccupation;
  importFaitCeMois: boolean;
  kpiLoyersEncaisses: number | null;
  kpiAttendu: number | null;
  kpiImpayes: number | null;
  kpiSansPaiement: number | null;
  kpiLocatairesActifs: number;
  dernierImport: DernierImport | null;
  nombreNonIdentifiees: number;
  historique: PointHistorique[];
  notifications: Notification[];
  rentabiliteParBien: RentabiliteItem[];
  lignesImpayes: LigneImpaye[];
  tendanceLoyersEncaisses: Tendance | null;
  tendanceOccupation: Tendance | null;
  tendanceImpayes: Tendance | null;
}

export async function getDashboardPageData(userId: number): Promise<DashboardPageData> {
  const aujourdHui = new Date();
  const mois = aujourdHui.getUTCMonth() + 1;
  const annee = aujourdHui.getUTCFullYear();

  const [biens, loyersDuMois, kpiLocatairesActifs, dernierImportRow, nombreNonIdentifiees, toutesLesLocations, paiementsAnnee, rentabiliteParBien] =
    await Promise.all([
      getBiensPageData(userId),
      getLoyersPageData({ bienId: null, mois, annee, locataireId: null, boxId: null, statut: null }, userId),
      prisma.locataire.count({ where: { statut: "actif", utilisateurId: userId } }),
      prisma.paiement.findFirst({
        where: { mois, annee, source: "import_csv", location: { box: { bien: { utilisateurId: userId } } } },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      prisma.transactionNonIdentifiee.count({ where: { utilisateurId: userId } }),
      prisma.location.findMany({
        where: { box: { bien: { utilisateurId: userId } } },
        select: { id: true, dateEntree: true, dateFin: true, loyerActuel: true },
      }),
      prisma.paiement.findMany({
        where: { annee, mois: { lte: mois }, location: { box: { bien: { utilisateurId: userId } } } },
        select: { locationId: true, mois: true, montant: true },
      }),
      getRentabiliteParBien(userId),
    ]);

  const boxesLoues = biens.reduce((acc, b) => acc + b.nombreBoxesLoues, 0);
  const boxesTotal = biens.reduce((acc, b) => acc + b.nombreBoxesTotal, 0);
  const kpiOccupation: KPIOccupation = {
    tauxOccupation: boxesTotal > 0 ? boxesLoues / boxesTotal : null,
    boxesLoues,
    boxesTotal,
  };

  const importFaitCeMois = dernierImportRow !== null;
  const dernierImport: DernierImport | null = dernierImportRow
    ? { date: dernierImportRow.createdAt, mois, annee }
    : null;

  const paiementsParLocationMois = new Map<number, Map<string, number>>();
  const encaisseParMois = new Map<number, number>();
  for (const p of paiementsAnnee) {
    const montant = p.montant.toNumber();
    encaisseParMois.set(p.mois, (encaisseParMois.get(p.mois) ?? 0) + montant);

    if (!paiementsParLocationMois.has(p.locationId)) {
      paiementsParLocationMois.set(p.locationId, new Map());
    }
    const parMois = paiementsParLocationMois.get(p.locationId)!;
    const cle = cleMois(annee, p.mois);
    parMois.set(cle, (parMois.get(cle) ?? 0) + montant);
  }

  const historique = calculerHistorique12Mois(
    toutesLesLocations.map((l) => ({
      id: l.id,
      dateEntree: l.dateEntree,
      dateFin: l.dateFin,
      loyerActuel: l.loyerActuel.toNumber(),
    })),
    paiementsParLocationMois,
    encaisseParMois,
    annee,
  );

  const notifications: Notification[] = [];
  // Gardé cohérent avec les KPIs/Actions urgentes : sans import CSV ce mois,
  // les impayés ne sont pas fiables (des paiements bancaires peuvent
  // manquer), donc pas de notification "impayés"/"relances" tant que
  // `importFaitCeMois` est faux.
  if (importFaitCeMois && loyersDuMois.indicateurs.nombreImpayes > 0) {
    notifications.push({
      type: "impayes",
      priorite: "haute",
      message: `${loyersDuMois.indicateurs.nombreImpayes} impayé${loyersDuMois.indicateurs.nombreImpayes > 1 ? "s" : ""} détecté${loyersDuMois.indicateurs.nombreImpayes > 1 ? "s" : ""}`,
      lien: "/loyers?statut=impaye",
    });
  }
  if (nombreNonIdentifiees > 0) {
    notifications.push({
      type: "non_identifiees",
      priorite: "moyenne",
      message: `${nombreNonIdentifiees} paiement${nombreNonIdentifiees > 1 ? "s" : ""} nécessit${nombreNonIdentifiees > 1 ? "ent" : "e"} une attribution manuelle`,
      lien: "/loyers/import",
    });
  }

  const lignesImpayes: LigneImpaye[] = importFaitCeMois
    ? loyersDuMois.lignesImpayees.map((l) => ({
        locationId: l.locationId,
        boxNumero: l.boxNumero,
        locataireNom: l.locataireNom,
        locatairePrenom: l.locatairePrenom,
        loyerActuel: l.loyerActuel,
        montantRecu: l.montantRecu,
        statut: l.statut,
      }))
    : [];

  // Tendances M-1 — disponibles seulement si mois >= 2 (historique ne couvre que l'année en cours)
  let tendanceLoyersEncaisses: Tendance | null = null;
  let tendanceOccupation: Tendance | null = null;
  let tendanceImpayes: Tendance | null = null;

  if (mois >= 2) {
    const pointM = historique[mois - 1]; // mois courant (index 0-based)
    const pointM1 = historique[mois - 2]; // M-1

    // Tendance loyers encaissés (seulement si import fait ce mois)
    if (importFaitCeMois && pointM1.encaisse > 0) {
      const delta = pointM.encaisse - pointM1.encaisse;
      const pct = Math.round((delta / pointM1.encaisse) * 100);
      tendanceLoyersEncaisses = {
        deltaAbsolu: delta,
        formatee: `${delta >= 0 ? "+" : ""}${pct}% vs M-1`,
        augmentationEstBonne: true,
      };
    }

    // Tendance occupation (nb de locations actives)
    if (pointM1.locationsActivesCount > 0 || pointM.locationsActivesCount > 0) {
      const delta = pointM.locationsActivesCount - pointM1.locationsActivesCount;
      const abs = Math.abs(delta);
      tendanceOccupation = {
        deltaAbsolu: delta,
        formatee: `${delta >= 0 ? "+" : "-"}${abs} location${abs !== 1 ? "s" : ""} vs M-1`,
        augmentationEstBonne: true,
      };
    }

    // Tendance impayés (seulement si import fait ce mois)
    if (importFaitCeMois && pointM1.attendu > 0) {
      const delta = pointM.nombreImpayes - pointM1.nombreImpayes;
      const abs = Math.abs(delta);
      tendanceImpayes = {
        deltaAbsolu: delta,
        formatee: `${delta >= 0 ? "+" : "-"}${abs} vs M-1`,
        augmentationEstBonne: false,
      };
    }
  }

  return {
    aujourdHui,
    mois,
    annee,
    kpiOccupation,
    importFaitCeMois,
    kpiLoyersEncaisses: importFaitCeMois ? loyersDuMois.indicateurs.encaisse : null,
    kpiAttendu: importFaitCeMois ? loyersDuMois.indicateurs.attendu : null,
    kpiImpayes: importFaitCeMois ? loyersDuMois.indicateurs.nombreImpayes : null,
    kpiSansPaiement: importFaitCeMois ? loyersDuMois.indicateurs.sansPaiementCeMois : null,
    kpiLocatairesActifs,
    dernierImport,
    nombreNonIdentifiees,
    historique,
    notifications,
    rentabiliteParBien,
    lignesImpayes,
    tendanceLoyersEncaisses,
    tendanceOccupation,
    tendanceImpayes,
  };
}
