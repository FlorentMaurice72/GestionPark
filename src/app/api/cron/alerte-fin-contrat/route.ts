import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { envoyerEmailAlerteFinContrat } from "@/lib/email";

const ALERTES_JOURS = [60, 30, 7];
const TOLERANCE_JOURS = 1;

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const locations = await prisma.location.findMany({
    where: { statut: "actif", dateFin: { not: null } },
    include: {
      box: {
        include: {
          bien: {
            include: { admin: { select: { email: true } } },
          },
        },
      },
      locataire: { select: { nom: true, prenom: true } },
    },
  });

  let envoyes = 0;
  const erreurs: string[] = [];

  for (const loc of locations) {
    if (!loc.dateFin) continue;

    const msParJour = 86_400_000;
    const diff = loc.dateFin.getTime() - today.getTime();
    const joursRestants = Math.round(diff / msParJour);

    const alerte = ALERTES_JOURS.find(
      (j) => Math.abs(joursRestants - j) <= TOLERANCE_JOURS
    );
    if (!alerte) continue;

    try {
      await envoyerEmailAlerteFinContrat(loc.box.bien.admin.email, {
        locataireNom: loc.locataire.nom,
        locatairePrenom: loc.locataire.prenom,
        bienNom: loc.box.bien.nom,
        boxNumero: loc.box.numero,
        dateFin: loc.dateFin,
        joursRestants: alerte,
      });
      envoyes++;
    } catch (e) {
      erreurs.push(`location ${loc.id}: ${String(e)}`);
    }
  }

  return NextResponse.json({ ok: true, envoyes, erreurs });
}
