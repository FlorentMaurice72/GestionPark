import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBoxesVacantsGroupees, getLocatairesActifsSimple } from "@/lib/locataires/data";
import { AppNavWrapper } from "@/components/AppNavWrapper";
import { DeconnexionButton } from "@/components/DeconnexionButton";
import { EntreeExpressWizard } from "./_components/EntreeExpressWizard";

export default async function NouvelleLocationPage({
  searchParams,
}: {
  searchParams: Promise<{ boxId?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = parseInt(session.user!.id!);

  const { boxId: boxIdStr } = await searchParams;
  const boxIdPreselectionne = boxIdStr ? parseInt(boxIdStr) : null;

  const [bienGroupes, locatairesActifs] = await Promise.all([
    getBoxesVacantsGroupees(userId),
    getLocatairesActifsSimple(userId),
  ]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <AppNavWrapper />
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center gap-3">
          <Link
            href="/locataires"
            className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            ← Locataires
          </Link>
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Entrée Express
          </h1>
        </div>
        <DeconnexionButton />
      </header>

      <main className="mx-auto max-w-2xl px-6 py-6">
        <p className="mb-6 text-sm text-neutral-500">
          Créez un bail en moins de 2 minutes — locataire, lot(s), conditions, et email de bienvenue en une seule opération.
        </p>
        <EntreeExpressWizard
          bienGroupes={bienGroupes}
          locatairesActifs={locatairesActifs}
          boxIdPreselectionne={boxIdPreselectionne}
        />
      </main>
    </div>
  );
}
