"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { connexionDemo } from "@/lib/demo/actions";

function LogoSVG({ size = 28 }: { size?: number }) {
  const h = Math.round(size * 0.75);
  return (
    <svg width={size} height={h} viewBox="0 0 80 60" aria-hidden="true">
      <polygon points="30,4 50,14 30,24 10,14" fill="#20B2AA" />
      <polygon points="10,14 30,24 30,42 10,32" fill="#0097A7" />
      <polygon points="30,24 50,14 50,32 30,42" fill="#0047AB" />
      <polygon points="50,18 62,24 50,30 38,24" fill="#20B2AA" />
      <polygon points="50,30 62,24 62,38 50,44" fill="#0047AB" />
      <circle cx="26" cy="40" r="8" fill="#0097A7" />
      <circle cx="26" cy="40" r="3.5" fill="white" />
      <rect x="32" y="37" width="17" height="5" rx="2" fill="#0097A7" />
    </svg>
  );
}

const FEATURES = [
  { icon: "📦", label: "Gestion des boxs & biens" },
  { icon: "👤", label: "Locataires & contrats" },
  { icon: "💶", label: "Suivi des loyers & relances" },
  { icon: "✍️", label: "Signature électronique" },
];

export default function DemoPage() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDemo() {
    setError(null);
    startTransition(async () => {
      const result = await connexionDemo();
      if (!result.success) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="flex items-center gap-3">
          <LogoSVG size={30} />
          <span
            className="text-lg font-bold tracking-wide"
            style={{ color: "#0F2C59", fontFamily: "var(--font-space-grotesk, sans-serif)" }}
          >
            GESTIONPARK
          </span>
        </div>
        <Link
          href="/signup"
          className="text-sm font-medium px-4 py-2 rounded-md text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "#0047AB" }}
        >
          Créer un compte →
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-10 gap-10">
        {/* Hero text */}
        <div className="text-center max-w-xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 mb-3">
            Découvrez GestionPark en action
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm sm:text-base">
            Gérez vos boxs de stockage simplement : locataires, loyers, baux et relances depuis une seule interface.
          </p>
        </div>

        {/* Animation / "vidéo" */}
        <div className="w-full max-w-3xl">
          <div
            className="relative w-full overflow-hidden rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-700"
            style={{ aspectRatio: "16/9", background: "#0F2C59" }}
          >
            <a
              href="/videos/anim-marketing.html"
              target="_blank"
              rel="noopener noreferrer"
              className="group absolute inset-0 flex items-center justify-center"
              aria-label="Voir la démonstration GestionPark"
            >
              <div className="text-center px-6">
                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/10 ring-2 ring-white/20 transition-transform group-hover:scale-110">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="white" aria-hidden="true">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
                <p className="text-sm font-semibold text-white">Voir la démonstration</p>
                <p className="mt-1 text-xs text-white/60">Nouvelle version en préparation</p>
              </div>
            </a>
          </div>
          <p className="text-center text-xs text-neutral-400 mt-2">
            Aperçu interactif — données fictives à des fins de démonstration
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3">
          {FEATURES.map((f) => (
            <div
              key={f.label}
              className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-700 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </div>
          ))}
        </div>

        {/* CTA card */}
        <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm text-center dark:border-neutral-800 dark:bg-neutral-900">
          <h2 className="mb-2 text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Essayer avec un vrai compte démo
          </h2>
          <p className="mb-6 text-sm text-neutral-500 dark:text-neutral-400">
            Tableau de bord pré-rempli avec des données fictives réalistes.
          </p>

          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error === "demo_not_configured" ? (
                <>
                  La démo n&apos;est pas encore disponible.{" "}
                  <Link href="/signup" className="font-medium underline">
                    Créez votre compte gratuit →
                  </Link>
                </>
              ) : (
                "Une erreur est survenue. Veuillez réessayer."
              )}
            </div>
          ) : pending ? (
            <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Connexion en cours…
            </div>
          ) : (
            <button
              onClick={handleDemo}
              className="w-full rounded-md px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#0047AB" }}
            >
              Accéder à la démo →
            </button>
          )}

          <p className="mt-4 text-xs text-neutral-400">
            Compte de démonstration — aucune installation requise.
          </p>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-neutral-400">
        <Link href="/" className="underline hover:text-neutral-600">
          ← Retour à l&apos;accueil
        </Link>
        {" · "}
        <Link href="/signup" className="underline hover:text-neutral-600">
          Créer un compte gratuit
        </Link>
      </footer>
    </div>
  );
}
