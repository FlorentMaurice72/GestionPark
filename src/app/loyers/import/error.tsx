"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ImportError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[import/error]", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div>
          <Link href="/loyers" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100">
            ← Retour à Loyers &amp; Paiements
          </Link>
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Import d&apos;un relevé bancaire
          </h1>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/40">
          <h2 className="mb-2 text-sm font-semibold text-red-900 dark:text-red-200">
            Une erreur est survenue lors du chargement de la page
          </h2>
          {error.digest && (
            <p className="mb-3 text-xs text-red-700 dark:text-red-400 font-mono">
              Réf. : {error.digest}
            </p>
          )}
          <div className="flex gap-3">
            <button
              onClick={reset}
              className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              Réessayer
            </button>
            <Link
              href="/loyers"
              className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-100 dark:border-red-700 dark:text-red-300"
            >
              Retour aux loyers
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
