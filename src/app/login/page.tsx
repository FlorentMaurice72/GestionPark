import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { TropDeTentatives } from "@/lib/login-rate-limit";
import { DemoModal } from "@/components/DemoModal";
import { LoginSubmitButton } from "./_components/LoginSubmitButton";

async function login(formData: FormData) {
  "use server";

  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof TropDeTentatives) {
      redirect("/login?error=trop-de-tentatives");
    }
    if (error instanceof AuthError) {
      redirect("/login?error=1");
    }
    throw error;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reset?: string; inscription?: string }>;
}) {
  const { error, reset, inscription } = await searchParams;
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

        {/* Accroche + features */}
        <div className="relative space-y-8">
          <div>
            <h2 className="font-display text-3xl font-bold leading-snug text-white">
              Gérez vos biens locatifs.<br />
              <span className="text-canard">En toute autonomie.</span>
            </h2>
            <p className="mt-3 text-sm text-white/60 leading-relaxed">
              L&apos;outil pensé pour les propriétaires de boxs,<br />garages et places de parking.
            </p>
          </div>

          <ul className="space-y-3">
            {[
              "Loyers et quittances automatiques",
              "Import CSV bancaire",
              "Relances impayés en un clic",
              "Révision ICC / IRL automatique",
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
            30 jours gratuits · Sans carte bancaire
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
                {inscription === "1" ? "Bienvenue !" : "Bon retour !"}
              </h1>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                {inscription === "1"
                  ? "Votre compte est créé. Connectez-vous pour démarrer."
                  : "Connectez-vous à votre espace GestionPark."}
              </p>
            </div>

            <form action={login} className="space-y-5">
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
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Mot de passe
                  </label>
                  <Link
                    href="/login/mot-de-passe-oublie"
                    className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
                  >
                    Oublié ?
                  </Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-colors focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-600"
                />
              </div>

              {inscription === "1" && !error && (
                <p className="rounded-lg bg-green-50 px-3.5 py-2.5 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">
                  Compte créé avec succès. Connectez-vous.
                </p>
              )}
              {reset === "1" && !error && (
                <p className="rounded-lg bg-green-50 px-3.5 py-2.5 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">
                  Mot de passe réinitialisé. Vous pouvez vous connecter.
                </p>
              )}
              {error === "trop-de-tentatives" && (
                <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  Trop de tentatives. Réessayez dans quelques minutes.
                </p>
              )}
              {error && error !== "trop-de-tentatives" && (
                <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  Email ou mot de passe incorrect.
                </p>
              )}

              <LoginSubmitButton />

              <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                Pas encore de compte ?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-brand hover:underline dark:text-blue-400"
                >
                  Créer un compte gratuit
                </Link>
              </p>

              <div className="border-t border-neutral-200 pt-4 dark:border-neutral-700">
                <DemoModal />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
