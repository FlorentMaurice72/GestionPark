import { randomBytes } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { envoyerEmailBienvenue } from "@/lib/email";

function genererCodeParrainage(): string {
  return randomBytes(4).toString("hex").toUpperCase();
}

async function inscrire(formData: FormData) {
  "use server";

  // Rate limiting : max 5 inscriptions par IP sur 15 minutes (réutilise tentativeConnexion)
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const cleIp = `signup:${ip}`;
  const fenetre = new Date(Date.now() - 15 * 60 * 1000);
  const tentativesIp = await prisma.tentativeConnexion.count({
    where: { email: cleIp, reussie: false, createdAt: { gte: fenetre } },
  });
  if (tentativesIp >= 5) redirect("/signup?error=trop-de-tentatives");

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  const refCode = String(formData.get("ref") ?? "").trim().toUpperCase() || null;

  if (!email) redirect("/signup?error=email-requis");
  if (password.length < 8) redirect("/signup?error=mdp-trop-court");
  if (password !== confirmation) redirect("/signup?error=mdp-different");

  let existant;
  try {
    existant = await prisma.admin.findUnique({ where: { email } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    redirect(`/signup?error=db&detail=${encodeURIComponent(msg.slice(0, 200))}`);
  }
  if (existant) {
    await prisma.tentativeConnexion.create({ data: { email: cleIp, reussie: false } });
    redirect("/signup?error=email-pris");
  }

  try {
    const passwordHash = await hashPassword(password);
    const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    // Résoudre le parrain si un code de parrainage est fourni
    let referredById: number | null = null;
    if (refCode) {
      const parrain = await prisma.admin.findUnique({ where: { referralCode: refCode }, select: { id: true } });
      if (parrain) referredById = parrain.id;
    }

    // Générer un code unique (retry si collision, très improbable)
    let referralCode: string | null = null;
    for (let i = 0; i < 5; i++) {
      const candidat = genererCodeParrainage();
      const existe = await prisma.admin.findUnique({ where: { referralCode: candidat } });
      if (!existe) { referralCode = candidat; break; }
    }

    await prisma.admin.create({
      data: {
        email,
        passwordHash,
        trialEndsAt,
        subscriptionStatus: "trialing",
        referralCode,
        ...(referredById ? { referredById } : {}),
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    redirect(`/signup?error=db&detail=${encodeURIComponent(msg.slice(0, 200))}`);
  }

  /* Email de bienvenue — non-bloquant */
  try { await envoyerEmailBienvenue(email); } catch {}

  redirect("/login?inscription=1");
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; detail?: string; ref?: string }>;
}) {
  // detail déstructuré plus haut dans messages

  const { error, detail, ref } = await searchParams;

  const messages: Record<string, string> = {
    "email-requis": "L'adresse email est requise.",
    "mdp-trop-court": "Le mot de passe doit contenir au moins 8 caractères.",
    "mdp-different": "Les mots de passe ne correspondent pas.",
    "email-pris": "Un compte existe déjà avec cet email.",
    "trop-de-tentatives": "Trop de tentatives. Réessayez dans 15 minutes.",
    "db": `Erreur base de données : ${detail ?? "inconnue"}`,
  };

  const siteUrl = process.env.NEXT_PUBLIC_MARKETING_URL ?? "https://saas-marketing-florice.vercel.app";

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm space-y-4">
        <a
          href={siteUrl}
          className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          Retour au site
        </a>
      <div className="rounded-lg border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h1 className="mb-2 text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          GestionPark — Créer un compte
        </h1>
        <p className="mb-6 text-sm text-neutral-500 dark:text-neutral-400">
          Gérez vos boxs en libre-service.
        </p>

        {ref && (
          <div className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700 dark:bg-green-950 dark:text-green-300">
            🎁 Vous avez été parrainé — votre essai inclut 1 mois offert supplémentaire.
          </div>
        )}
        <form action={inscrire} className="space-y-4">
          {ref && <input type="hidden" name="ref" value={ref} />}
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
            />
            <p className="mt-1 text-xs text-neutral-400">8 caractères minimum</p>
          </div>

          <div>
            <label
              htmlFor="confirmation"
              className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Confirmer le mot de passe
            </label>
            <input
              id="confirmation"
              name="confirmation"
              type="password"
              required
              autoComplete="new-password"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          {error && messages[error] && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">{messages[error]}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-dk"
          >
            Créer mon compte
          </button>

          <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
            Déjà un compte ?{" "}
            <Link
              href="/login"
              className="underline hover:text-neutral-700 dark:hover:text-neutral-200"
            >
              Se connecter
            </Link>
          </p>
        </form>
      </div>
      </div>
    </div>
  );
}
