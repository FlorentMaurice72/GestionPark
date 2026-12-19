import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBiensPageData } from "@/lib/biens/data";
import { PlanParkingCard } from "./_components/PlanParkingCard";

export const metadata: Metadata = { robots: { index: false, follow: false } };
import { AppNavWrapper } from "@/components/AppNavWrapper";
import { DeconnexionButton } from "@/components/DeconnexionButton";

export default async function BiensPage() {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = parseInt(session.user!.id!);

  const biens = await getBiensPageData(userId);

  return (
    <div className="min-h-screen bg-neutral-50 pb-16 dark:bg-neutral-950 md:pb-0">
      <AppNavWrapper />
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-4 dark:border-neutral-800 dark:bg-neutral-900 sm:px-6">
        <h1 className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">Mes biens immobiliers</h1>
        <div className="flex items-center gap-3">
          <Link
            href="/biens/nouveau"
            data-tour="ajouter-bien"
            className="rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dk"
          >
            + Ajouter
          </Link>
          <div className="hidden md:block"><DeconnexionButton /></div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
        {biens.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 bg-white px-8 py-14 text-center dark:border-neutral-800 dark:bg-neutral-900">
            {/* Plan parking vide illustré */}
            <svg
              className="mx-auto mb-5"
              width="220"
              height="118"
              viewBox="0 0 220 118"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="empty-bg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#132D5E" />
                  <stop offset="100%" stopColor="#091C3A" />
                </linearGradient>
              </defs>
              <rect width="220" height="118" rx="12" fill="url(#empty-bg)" />
              {/* Allée */}
              <rect y="51" width="220" height="16" fill="white" fillOpacity=".04" />
              <line x1="8" y1="59" x2="92" y2="59" stroke="#F59E0B" strokeWidth="1" strokeDasharray="8 5" strokeOpacity=".35" />
              <circle cx="110" cy="59" r="8" fill="#F59E0B" fillOpacity=".15" />
              <text x="110" y="63" textAnchor="middle" fontSize="9" fontWeight="800" fill="#F59E0B" fillOpacity=".55" fontFamily="Inter, system-ui">P</text>
              <line x1="128" y1="59" x2="212" y2="59" stroke="#F59E0B" strokeWidth="1" strokeDasharray="8 5" strokeOpacity=".35" />
              {/* 7 cases fantômes rangée nord */}
              {[8, 39, 70, 101, 132, 163, 182].map((x, i) => (
                <g key={`n${i}`}>
                  <rect x={x} y="6" width={i === 6 ? 24 : 27} height="43" rx="2.5" fill="white" fillOpacity=".04" stroke="white" strokeWidth="1" strokeOpacity=".12" strokeDasharray="4 3" />
                  {i === 0 ? (
                    <text x={x + 13} y="31" textAnchor="middle" fontSize="14" fill="white" fillOpacity=".18" fontFamily="Inter, system-ui">+</text>
                  ) : (
                    <text x={x + 13} y="31" textAnchor="middle" fontSize="6.5" fill="white" fillOpacity=".1" fontWeight="600" fontFamily="Inter, system-ui">{String(i + 1).padStart(2, "0")}</text>
                  )}
                </g>
              ))}
              {/* 7 cases fantômes rangée sud */}
              {[8, 39, 70, 101, 132, 163, 182].map((x, i) => (
                <rect key={`s${i}`} x={x} y="69" width={i === 6 ? 24 : 27} height="43" rx="2.5" fill="white" fillOpacity=".04" stroke="white" strokeWidth="1" strokeOpacity=".12" strokeDasharray="4 3" />
              ))}
            </svg>
            <h2 className="mb-2 text-base font-semibold text-neutral-800 dark:text-neutral-200">
              Aucun bien enregistré
            </h2>
            <p className="mx-auto mb-6 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
              Ajoutez votre premier site — parking, garage ou boxs — pour commencer à gérer vos locations.
            </p>
            <Link
              href="/biens/nouveau"
              className="inline-block rounded-md px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#0047AB" }}
            >
              Ajouter mon premier bien →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {biens.map((bien, i) => (
              <PlanParkingCard
                key={bien.id}
                id={bien.id}
                nom={bien.nom}
                adresseComplete={bien.adresseComplete}
                nombreBoxesLoues={bien.nombreBoxesLoues}
                nombreBoxesVacants={bien.nombreBoxesVacants}
                colorIndex={i}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
