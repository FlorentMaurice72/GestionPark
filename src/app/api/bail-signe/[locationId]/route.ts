import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { genererUrlSignee } from "@/lib/supabase-storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locationId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { locationId: locationIdStr } = await params;
  const locationId = parseInt(locationIdStr);
  if (!locationId || isNaN(locationId)) {
    return NextResponse.json({ error: "Paramètre invalide" }, { status: 400 });
  }

  const userId = parseInt(session.user.id);

  const location = await prisma.location.findFirst({
    where: {
      id: locationId,
      bailStatutSignature: "signe",
      box: { bien: { utilisateurId: userId } },
    },
    select: { id: true },
  });

  if (!location) {
    return NextResponse.json({ error: "Bail introuvable" }, { status: 404 });
  }

  const chemin = `bails-signes/${locationId}/bail-signe.pdf`;
  const url = await genererUrlSignee(chemin, 3600);

  return NextResponse.redirect(url, { status: 302 });
}
