import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getLocationsDuesRevision } from "@/lib/revision/data";
import { getDernierIndice, dernierIndicePerime, labelTrimestre } from "@/lib/revision/indices";
import { AppNavWrapper } from "@/components/AppNavWrapper";
import { DeconnexionButton } from "@/components/DeconnexionButton";
import { RevisionTable } from "./_components/RevisionTable";

export const metadata = { title: "Révision des loyers" };

export default async function RevisionPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = parseInt(session.user!.id!);
  const locations = await getLocationsDuesRevision(userId);

  const indicesPerimes = (["IRL", "ICC"] as const)
    .filter((t) => dernierIndicePerime(t))
    .map((t) => {
      const dernier = getDernierIndice(t);
      return dernier ? `${t} (dernier : ${labelTrimestre(dernier)})` : t;
    });

  return (
    <div className="min-h-screen bg-neutral-50 pb-16 dark:bg-neutral-950 md:pb-0">
      <AppNavWrapper />
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-4 dark:border-neutral-800 dark:bg-neutral-900 sm:px-6">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Révision des loyers
          </h1>
          <p className="text-xs text-neutral-500">
            Locations avec révision ICC ou IRL due ou à venir dans 30 jours
          </p>
        </div>
        <div className="hidden md:block">
          <DeconnexionButton />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {indicesPerimes.length > 0 && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            <span className="font-semibold">Indices INSEE périmés</span> — les indices suivants n&apos;ont pas été mis à jour depuis plus de 6 mois : {indicesPerimes.join(", ")}. Les révisions calculées peuvent ne plus être conformes. Mettez à jour{" "}
            <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/60">src/lib/revision/indices.ts</code>{" "}
            avec les dernières valeurs publiées sur insee.fr.
          </div>
        )}
        <RevisionTable locations={locations} />
      </main>
    </div>
  );
}
