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
    const trialEndsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    let referredById: number | null = null;
    if (refCode) {
      const parrain = await prisma.admin.findUnique({ where: { referralCode: refCode }, select: { id: true } });
      if (parrain) referredById = parrain.id;
    }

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

  try { await envoyerEmailBienvenue(email); } catch {}

  redirect("/login?inscription=1");
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; detail?: string; ref?: string }>;
}) {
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
    <div className="flex min-h-screen">
      {/* ── Panneau gauche – identité de marque ── */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-nuit via-[#152E5B] to-brand p-10 md:flex md:w-2/5 lg:w-1/2">
        {/* Grille subtile */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Logo */}
        <div className="relative">
          <span className="font-display text-xl font-bold text-white tracking-tight">GestionPark</span>
        </div>

        {/* Accroche */}
        <div className="relative space-y-8">
          <div>
            <h2 className="font-display text-3xl font-bold leading-snug text-white">
              Démarrez gratuitement.<br />
              <span className="text-canard">30 jours pour tout tester.</span>
            </h2>
            <p className="mt-3 text-sm text-white/60 leading-relaxed">
              Rejoignez les propriétaires qui gèrent<br />leurs boxs sans effort.
            </p>
          </div>

          <ul className="space-y-3">
            {[
              "Prêt en moins de 2 minutes",
              "Aucune carte bancaire requise",
              "Accès complet à toutes les fonctionnalités",
              "Résiliable à tout moment",
            ].map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-white/80">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-canard/20 text-canard">
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Badge bas */}
        <div className="relative">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs text-white/70">
            Sans engagement · Annulation en un clic
          </span>
        </div>
      </div>

      {/* ── Panneau droit – formulaire ── */}
      <div className="flex flex-1 flex-col bg-white dark:bg-neutral-950">
        {/* Barre supérieure */}
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <span className="font-display text-sm font-bold text-neutral-900 dark:text-neutral-100 md:hidden">
            GestionPark
          </span>
          <div className="hidden md:block" />
          <a
            href={siteUrl}
            className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Retour au site
          </a>
        </div>

        {/* Formulaire centré */}
        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                Créer votre compte
              </h1>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                30 jours gratuits · Sans carte bancaire.
              </p>
            </div>

            {ref && (
              <div className="mb-6 rounded-lg bg-green-50 px-3.5 py-3 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">
                🎁 Vous avez été parrainé — votre essai inclut 1 mois offert supplémentaire.
              </div>
            )}

            <form action={inscrire} className="space-y-5">
              {ref && <input type="hidden" name="ref" value={ref} />}

              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="vous@exemple.fr"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-colors focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-600"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Mot de passe
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="8 caractères minimum"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-colors focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-600"
                />
              </div>

              <div>
                <label htmlFor="confirmation" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Confirmer le mot de passe
                </label>
                <input
                  id="confirmation"
                  name="confirmation"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-colors focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-600"
                />
              </div>

              {error && messages[error] && (
                <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  {messages[error]}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center rounded-lg bg-brand px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dk transition-colors"
              >
                Créer mon compte gratuitement
              </button>

              <p className="text-center text-xs text-neutral-400 dark:text-neutral-500">
                En créant un compte, vous acceptez nos{" "}
                <Link href="/cgu" className="underline hover:text-neutral-600">CGU</Link>
                {" "}et notre{" "}
                <Link href="/confidentialite" className="underline hover:text-neutral-600">politique de confidentialité</Link>.
              </p>

              <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                Déjà un compte ?{" "}
                <Link href="/login" className="font-medium text-brand hover:underline dark:text-blue-400">
                  Se connecter
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
