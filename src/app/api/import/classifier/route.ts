import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const userId = parseInt(session.user.id);

  const body = await req.json();
  const { transactionId, type, locationId } = body as {
    transactionId: number;
    type: "loyer" | "ignore";
    locationId?: number;
  };

  if (typeof transactionId !== "number") {
    return NextResponse.json({ error: "transactionId invalide." }, { status: 400 });
  }
  if (type !== "loyer" && type !== "ignore") {
    return NextResponse.json({ error: "type invalide." }, { status: 400 });
  }
  if (type === "loyer" && typeof locationId !== "number") {
    return NextResponse.json({ error: "locationId requis pour le type loyer." }, { status: 400 });
  }

  // Vérifier que la transaction appartient à l'utilisateur
  const tx = await prisma.transactionNonIdentifiee.findUnique({
    where: { id: transactionId },
  });
  if (!tx || tx.utilisateurId !== userId) {
    return NextResponse.json({ error: "Transaction introuvable." }, { status: 404 });
  }

  if (type === "loyer") {
    // Vérifier que la location appartient à l'utilisateur
    const location = await prisma.location.findFirst({
      where: { id: locationId!, box: { bien: { utilisateurId: userId } } },
    });
    if (!location) {
      return NextResponse.json({ error: "Location introuvable." }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.paiement.create({
        data: {
          locationId: location.id,
          mois: tx.mois,
          annee: tx.annee,
          montant: tx.montant,
          datePaiement: tx.datePaiement,
          mode: "virement",
          source: "import_csv",
        },
      }),
      prisma.transactionNonIdentifiee.delete({ where: { id: transactionId } }),
    ]);
  } else {
    await prisma.transactionNonIdentifiee.delete({ where: { id: transactionId } });
  }

  revalidatePath("/loyers");
  revalidatePath("/loyers/banque");

  return NextResponse.json({ success: true });
}
