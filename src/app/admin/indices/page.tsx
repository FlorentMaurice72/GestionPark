import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ajouterIndice, supprimerIndice } from "./actions";

export const metadata = { title: "Admin · Indices INSEE — GestionPark" };
export const dynamic = "force-dynamic";

function labelTrimestre(t: number) {
  return `T${t}`;
}

export default async function AdminIndicesPage() {
  const session = await auth();
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!session || !ownerEmail || session.user?.email !== ownerEmail) {
    redirect("/");
  }

  const indices = await prisma.indiceRevision.findMany({
    orderBy: [{ type: "asc" }, { annee: "desc" }, { trimestre: "desc" }],
  });

  const irl = indices.filter((i) => i.type === "IRL");
  const icc = indices.filter((i) => i.type === "ICC");

  const tableClass = "w-full text-sm";
  const thClass = "px-4 py-2 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide";
  const tdClass = "px-4 py-2 text-neutral-700 dark:text-neutral-300";

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 pb-16">
      <header className="border-b border-neutral-200 bg-white px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              Admin · Indices INSEE
            </h1>
            <p className="text-xs text-neutral-500">
              IRL (Indice de Référence des Loyers) · ICC (Indice du Coût de la Construction)
            </p>
          </div>
          <Link
            href="/admin"
            className="text-sm text-neutral-500 underline hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
          >
            ← Retour admin
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-8">

        {/* ── Formulaire d'ajout ─────────────────────────────────────── */}
        <section>
          <h2 className="mb-4 text-sm font-semibold text-neutral-700 dark:text-neutral-300">
            Ajouter / mettre à jour un indice
          </h2>
          <form
            action={ajouterIndice}
            className="flex flex-wrap items-end gap-3 rounded-xl border border-neutral-200 bg-white px-6 py-5 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500">Type</label>
              <select
                name="type"
                required
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              >
                <option value="IRL">IRL</option>
                <option value="ICC">ICC</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500">Année</label>
              <input
                name="annee"
                type="number"
                min="2000"
                max="2100"
                required
                placeholder="2026"
                className="w-24 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500">Trimestre</label>
              <select
                name="trimestre"
                required
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              >
                <option value="1">T1</option>
                <option value="2">T2</option>
                <option value="3">T3</option>
                <option value="4">T4</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500">Valeur publiée INSEE</label>
              <input
                name="valeur"
                type="text"
                required
                placeholder="148,37"
                className="w-28 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[--brand] px-5 py-2 text-sm font-semibold text-white hover:bg-[--nuit] transition-colors"
            >
              Enregistrer
            </button>
          </form>
          <p className="mt-2 text-xs text-neutral-400">
            Source : <a href="https://www.insee.fr/fr/statistiques/series" target="_blank" rel="noopener noreferrer" className="underline hover:text-neutral-600">insee.fr/fr/statistiques/series</a>
            &nbsp;— Série IRL : 001515333 · Série ICC : 000008630
          </p>
        </section>

        {/* ── Tableaux ─────────────────────────────────────────────────── */}
        {[
          { label: "IRL — Indice de Référence des Loyers", rows: irl },
          { label: "ICC — Indice du Coût de la Construction", rows: icc },
        ].map(({ label, rows }) => (
          <section key={label}>
            <h2 className="mb-3 text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {label}
              <span className="ml-2 text-xs font-normal text-neutral-400">({rows.length} trimestres)</span>
            </h2>
            {rows.length === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-400 dark:border-neutral-700">
                Aucun indice en base — utilisez le formulaire ci-dessus ou lancez le seed.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <table className={tableClass}>
                  <thead>
                    <tr className="border-b border-neutral-100 dark:border-neutral-800">
                      <th className={thClass}>Période</th>
                      <th className={thClass}>Valeur</th>
                      <th className={thClass}>Ajouté le</th>
                      <th className={thClass + " text-right"}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr
                        key={row.id}
                        className={i < rows.length - 1 ? "border-b border-neutral-100 dark:border-neutral-800" : ""}
                      >
                        <td className={tdClass + " font-medium"}>
                          {labelTrimestre(row.trimestre)} {row.annee}
                        </td>
                        <td className={tdClass + " font-mono"}>
                          {Number(row.valeur).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className={tdClass + " text-neutral-400"}>
                          {row.createdAt.toLocaleDateString("fr-FR")}
                        </td>
                        <td className={tdClass + " text-right"}>
                          <form action={supprimerIndice.bind(null, row.id)}>
                            <button
                              type="submit"
                              className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            >
                              Supprimer
                            </button>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        {/* ── Info seed ─────────────────────────────────────────────────── */}
        <section className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 dark:border-amber-900/40 dark:bg-amber-900/10">
          <p className="text-sm text-amber-800 dark:text-amber-300">
            <strong>Première mise en prod :</strong> exécuter <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/30">npx tsx prisma/seed-indices.ts</code> pour
            pré-remplir la table avec les indices historiques du code source.
          </p>
        </section>

      </main>
    </div>
  );
}
