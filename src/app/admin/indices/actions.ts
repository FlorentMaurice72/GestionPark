"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function checkOwner() {
  const session = await auth();
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!session || !ownerEmail || session.user?.email !== ownerEmail) {
    redirect("/");
  }
}

export async function ajouterIndice(formData: FormData) {
  await checkOwner();

  const type = formData.get("type") as string;
  const annee = parseInt(formData.get("annee") as string, 10);
  const trimestre = parseInt(formData.get("trimestre") as string, 10);
  const valeur = parseFloat((formData.get("valeur") as string).replace(",", "."));

  if (!["IRL", "ICC"].includes(type)) throw new Error("Type invalide");
  if (![1, 2, 3, 4].includes(trimestre)) throw new Error("Trimestre invalide");
  if (isNaN(annee) || annee < 2000 || annee > 2100) throw new Error("Année invalide");
  if (isNaN(valeur) || valeur <= 0) throw new Error("Valeur invalide");

  await prisma.indiceRevision.upsert({
    where: { type_annee_trimestre: { type, annee, trimestre } },
    create: { type, annee, trimestre, valeur },
    update: { valeur },
  });

  revalidatePath("/admin/indices");
}

export async function supprimerIndice(id: number) {
  await checkOwner();
  await prisma.indiceRevision.delete({ where: { id } });
  revalidatePath("/admin/indices");
}
