import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRequisition } from "@/lib/nordigen";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref") ?? "";
  // Format: gp-{adminId}-{timestamp}-{hmac32}
  const parts = ref.split("-");
  if (parts.length !== 4 || parts[0] !== "gp") {
    return NextResponse.redirect(new URL("/loyers/banque?erreur=callback", req.url));
  }
  const adminId = parseInt(parts[1]);
  const timestamp = parseInt(parts[2]);
  const hmac = parts[3];
  if (isNaN(adminId) || isNaN(timestamp)) {
    return NextResponse.redirect(new URL("/loyers/banque?erreur=callback", req.url));
  }
  if (Date.now() - timestamp > 3_600_000) {
    return NextResponse.redirect(new URL("/loyers/banque?erreur=expire", req.url));
  }
  const expected = createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(`${adminId}:${timestamp}`)
    .digest("hex")
    .slice(0, 32);
  try {
    if (!timingSafeEqual(Buffer.from(hmac), Buffer.from(expected))) {
      return NextResponse.redirect(new URL("/loyers/banque?erreur=callback", req.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/loyers/banque?erreur=callback", req.url));
  }

  try {
    const connection = await prisma.bankConnection.findFirst({
      where: { adminId, statut: "pending" },
      orderBy: { createdAt: "desc" },
    });

    if (!connection) {
      return NextResponse.redirect(new URL("/loyers/banque?erreur=introuvable", req.url));
    }

    const requisition = await getRequisition(connection.requisitionId);

    if (requisition.accounts && requisition.accounts.length > 0) {
      await prisma.bankConnection.update({
        where: { id: connection.id },
        data: { accountIds: requisition.accounts, statut: "linked" },
      });
    }

    return NextResponse.redirect(new URL("/loyers/banque?connexion=ok", req.url));
  } catch (err) {
    console.error("[banque/callback]", err);
    return NextResponse.redirect(new URL("/loyers/banque?erreur=sync", req.url));
  }
}
