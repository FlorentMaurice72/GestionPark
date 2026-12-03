"use client";

import { useState } from "react";
import { PasswordInput } from "@/components/PasswordInput";

const champClasses =
  "w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-colors focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-600";

export function SignupPasswordFields() {
  const [mdp, setMdp] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const mismatch = confirmation.length > 0 && mdp !== confirmation;

  return (
    <>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Mot de passe
        </label>
        <PasswordInput
          id="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="8 caractères minimum"
          className={champClasses}
          onValueChange={setMdp}
        />
      </div>

      <div>
        <label htmlFor="confirmation" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Confirmer le mot de passe
        </label>
        <PasswordInput
          id="confirmation"
          name="confirmation"
          required
          autoComplete="new-password"
          placeholder="••••••••"
          className={champClasses}
          onValueChange={setConfirmation}
        />
        {mismatch && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">Les mots de passe ne correspondent pas.</p>
        )}
      </div>
    </>
  );
}
