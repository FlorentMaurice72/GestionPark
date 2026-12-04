"use client";

import { useActionState, useState } from "react";
import { reinitialiserMotDePasse, type ActionState } from "@/lib/reset-password/actions";
import { PasswordInput } from "@/components/PasswordInput";

const ETAT_INITIAL: ActionState = { success: false };

export function ReinitialiserForm({ token }: { token: string }) {
  const [etat, formAction, enCours] = useActionState(reinitialiserMotDePasse, ETAT_INITIAL);
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const mismatch = confirmation.length > 0 && nouveauMdp !== confirmation;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      <div>
        <label htmlFor="motDePasse" className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Nouveau mot de passe
        </label>
        <PasswordInput
          id="motDePasse"
          name="motDePasse"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
          onValueChange={setNouveauMdp}
        />
      </div>

      <div>
        <label htmlFor="confirmation" className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Confirmer le mot de passe
        </label>
        <PasswordInput
          id="confirmation"
          name="confirmation"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
          onValueChange={setConfirmation}
        />
        {mismatch && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">Les mots de passe ne correspondent pas.</p>
        )}
      </div>

      {etat.error && <p className="text-sm text-red-600 dark:text-red-400">{etat.error}</p>}

      <button
        type="submit"
        disabled={enCours || mismatch}
        className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
      >
        {enCours ? "Enregistrement…" : "Réinitialiser"}
      </button>
    </form>
  );
}
