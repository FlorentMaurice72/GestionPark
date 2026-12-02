import Link from "next/link";
import { PricingSection } from "./PricingSection";
import { DashboardPreview } from "./DashboardPreview";
import { JsonLd } from "@/components/JsonLd";

const SITE_URL = process.env.NEXT_PUBLIC_URL ?? "https://gestionpark.fr";

const SOFTWARE_APP_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "GestionPark",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description:
    "Application SaaS de gestion de boxs de stockage, places de parking et garages pour propriétaires bailleurs. Suivi des loyers, impayés, révision ICC/IRL, import CSV bancaire et quittances PDF automatiques.",
  offers: {
    "@type": "Offer",
    price: "9.90",
    priceCurrency: "EUR",
    description: "Plan Essentiel — jusqu'à 30 unités (boxs, places, garages)",
  },
  featureList: [
    "Gestion multi-biens",
    "Import CSV bancaire",
    "Révision de loyer IRL/ICC automatique",
    "Quittances PDF automatiques",
    "Suivi des impayés",
    "Tableau de bord temps réel",
  ],
};

const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "GestionPark",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  sameAs: [`${SITE_URL}/blog`],
};

const FAQ_QUESTIONS = [
  {
    q: "Est-ce vraiment gratuit au départ ?",
    r: "Oui, 14 jours d'essai complet sans carte bancaire. Aucun prélèvement pendant la période d'essai. Un email de rappel est envoyé 3 jours avant la fin.",
  },
  {
    q: "Combien d'unités puis-je gérer ?",
    r: "Le plan Essentiel (9,90 €/mois) gère jusqu'à 30 unités (boxs de stockage, places de parking, garages). Le plan Pro (24,90 €/mois) est illimité, avec relances email automatiques, avis d'échéance mensuel et export comptable complet.",
  },
  {
    q: "Mon relevé bancaire est-il compatible ?",
    r: "Oui. GestionPark accepte les exports CSV de toutes les banques françaises : Crédit Mutuel, CIC, BNP Paribas, LCL, Société Générale, Boursorama et bien d'autres.",
  },
  {
    q: "Puis-je gérer plusieurs bâtiments ou sites ?",
    r: "Oui, le multi-biens est inclus dans les deux plans. Vous gérez autant de bâtiments que vous voulez depuis un seul compte avec une vue globale du taux d'occupation.",
  },
  {
    q: "Comment sont générées les quittances ?",
    r: "Après chaque paiement validé, GestionPark génère automatiquement une quittance PDF à votre nom de bailleur. Vous pouvez la télécharger et l'envoyer par email en un clic.",
  },
  {
    q: "Mes données sont-elles sécurisées ?",
    r: "Oui. Les données sont hébergées en Europe, transmises en HTTPS/TLS et sauvegardées quotidiennement. GestionPark ne revend jamais vos données.",
  },
  {
    q: "Y a-t-il une démo sans inscription ?",
    r: "Oui ! Vous pouvez accéder à un compte démo pré-rempli avec de vraies données fictives pour tester toutes les fonctionnalités. Cliquez sur \"Essayer la démo\" en haut de page.",
  },
  {
    q: "Puis-je annuler à tout moment ?",
    r: "Oui, sans frais ni préavis. Résiliez en un clic depuis votre espace facturation. Vos données restent accessibles 30 jours après la résiliation.",
  },
];

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_QUESTIONS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.r },
  })),
};

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
    titre: "Tableau de bord multi-biens",
    desc: "Vue globale en temps réel : taux d'occupation, loyers encaissés, impayés du mois et rentabilité par bâtiment sur 12 mois.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <path d="M12 16V4m0 0L8 8m4-4 4 4"/><path d="M4 20h16"/>
      </svg>
    ),
    titre: "Import CSV bancaire",
    desc: "Importez votre relevé Crédit Mutuel, BNP, LCL ou Société Générale. GestionPark identifie les loyers, les affecte automatiquement et détecte les doublons.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>
      </svg>
    ),
    titre: "Suivi des paiements & impayés",
    desc: "Chaque mois, visualisez d'un coup d'œil qui a payé, qui est en retard. Relancez par email directement depuis l'interface.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>
      </svg>
    ),
    titre: "Locataires & documents",
    desc: "Fiches locataires avec historique complet, baux, pièces justificatives et quittances PDF générées automatiquement après chaque paiement.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
      </svg>
    ),
    titre: "Révision de loyer (IRL / ICC)",
    desc: "GestionPark suit les dates de révision de chaque bail et propose une révision guidée avec rappel 30 jours avant l'échéance.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
    titre: "Rentabilité & statistiques",
    desc: "Pour chaque bien : loyers mensuels, charges, résultat net, et évolution sur 12 mois. Des chiffres clairs pour prendre les bonnes décisions.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <rect x="3" y="3" width="4" height="4" rx="0.5"/><rect x="10" y="3" width="4" height="4" rx="0.5"/><rect x="17" y="3" width="4" height="4" rx="0.5"/>
        <rect x="3" y="10" width="4" height="4" rx="0.5"/><rect x="10" y="10" width="4" height="4" rx="0.5"/><rect x="17" y="10" width="4" height="4" rx="0.5"/>
        <rect x="3" y="17" width="4" height="4" rx="0.5"/><rect x="10" y="17" width="4" height="4" rx="0.5"/><rect x="17" y="17" width="4" height="4" rx="0.5"/>
      </svg>
    ),
    titre: "Grille du parc",
    desc: "Visualisez l'état de chaque box en un coup d'œil : vert = payé, rouge = impayé, gris = vacant. Idéal pour repérer les trous et les relances prioritaires.",
  },
];

function LogoSVG({ size = 28, className = "" }: { size?: number; className?: string }) {
  const h = Math.round(size * 0.75);
  return (
    <svg width={size} height={h} viewBox="0 0 80 60" aria-hidden="true" className={className}>
      <polygon points="30,4 50,14 30,24 10,14" fill="#20B2AA" />
      <polygon points="10,14 30,24 30,42 10,32" fill="#0097A7" />
      <polygon points="30,24 50,14 50,32 30,42" fill="#0047AB" />
      <polygon points="50,18 62,24 50,30 38,24" fill="#20B2AA" />
      <polygon points="50,30 62,24 62,38 50,44" fill="#0047AB" />
      <circle cx="26" cy="40" r="8" fill="#0097A7" />
      <circle cx="26" cy="40" r="3.5" fill="white" />
      <rect x="32" y="37" width="17" height="5" rx="2" fill="#0097A7" />
      <rect x="42" y="42" width="3.5" height="3.5" fill="#0097A7" />
      <rect x="47" y="42" width="3.5" height="3.5" fill="#0097A7" />
    </svg>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <JsonLd data={SOFTWARE_APP_LD} />
      <JsonLd data={ORGANIZATION_LD} />
      <JsonLd data={FAQ_LD} />

      {/* ── Nav ─────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-40 border-b border-white/10 bg-nuit/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2 group">
            <LogoSVG size={30} />
            <span className="font-display text-lg font-bold tracking-wide text-white">
              GESTIONPARK
            </span>
          </Link>
          <div className="flex items-center gap-1 md:gap-2">
            <Link href="/tutoriel" className="hidden rounded-md px-3 py-1.5 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors sm:block">
              Tutoriel
            </Link>
            <Link href="/tarifs" className="hidden rounded-md px-3 py-1.5 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors sm:block">
              Tarifs
            </Link>
            <Link href="/demo" className="hidden rounded-md px-3 py-1.5 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors sm:block">
              Démo
            </Link>
            <Link href="/login" className="rounded-md px-3 py-1.5 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors">
              Se connecter
            </Link>
            <Link href="/signup" className="rounded-md bg-canard px-4 py-2 text-sm font-semibold text-white hover:bg-canard-dk transition-colors">
              Commencer
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-nuit via-[#152E5B] to-brand">
        {/* subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center md:py-32">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-canard/40 bg-canard/10 px-4 py-1.5 text-xs font-medium text-canard">
            <LogoSVG size={16} />
            Boxs · Places de parking · Garages
          </div>
          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
            Gérez vos biens locatifs.{" "}
            <span className="text-canard">En toute autonomie.</span>
          </h1>
          <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-white/65">
            Suivi des locations, paiements, locataires et biens depuis un seul
            tableau de bord. Sans agence, sans Excel.
          </p>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/signup"
              className="rounded-lg bg-canard px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-canard/25 hover:bg-canard-dk transition-colors"
            >
              Créer mon compte gratuitement →
            </Link>
            <Link
              href="/demo"
              className="flex items-center gap-2 rounded-lg border border-white/25 px-7 py-3.5 text-sm font-medium text-white/90 hover:bg-white/10 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 text-canard">
                <path d="M8 5v14l11-7z"/>
              </svg>
              Essayer la démo
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-white/45">
            {["Essai gratuit 14 jours", "Sans engagement", "Multi-biens", "Support client disponible", "Données hébergées en Europe"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <svg viewBox="0 0 12 12" fill="currentColor" className="h-3 w-3 text-canard flex-shrink-0"><path d="M10 3L5 8.5 2 5.5l1-1 2 2L9 2l1 1z"/></svg>
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Problème / Solution ─────────────────────────────────────── */}
      <section className="bg-neutral-50 px-6 py-20 dark:bg-neutral-900">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 sm:text-3xl">
              Beaucoup d'unités = beaucoup de gestion ?
            </h2>
            <p className="mt-2 text-neutral-500 dark:text-neutral-400">GestionPark centralise et automatise tout.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-red-100 bg-white p-8 dark:border-red-900/30 dark:bg-neutral-800">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 dark:border-red-800 dark:bg-red-950/60 dark:text-red-400">
                <span>✕</span> Le problème
              </div>
              <h3 className="mb-4 text-lg font-bold text-neutral-900 dark:text-neutral-100">Sans outil dédié</h3>
              <ul className="space-y-3">
                {[
                  "Suivre qui a payé, qui ne paie plus",
                  "Relancer les impayés à la main chaque mois",
                  "Retrouver quelle unité appartient à quel locataire",
                  "Importer les relevés bancaires et les rapprocher",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-600 dark:text-neutral-400">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-500 dark:bg-red-950">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-canard/30 bg-white p-8 dark:bg-neutral-800">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:border-green-800 dark:bg-green-950/60 dark:text-green-400">
                <span>✓</span> La solution GestionPark
              </div>
              <h3 className="mb-4 text-lg font-bold text-neutral-900 dark:text-neutral-100">Centralisez et automatisez</h3>
              <ul className="space-y-3">
                {[
                  "Tableau de bord multi-biens en temps réel",
                  "Import CSV bancaire avec matching automatique",
                  "Relances configurables par locataire",
                  "Documents centralisés : baux, quittances, charges",
                  "Historique complet de chaque location",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-600 dark:text-neutral-400">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-600 dark:bg-green-950">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Aperçu interactif ─────────────────────────────────────── */}
      <section className="overflow-hidden py-6 pb-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Aperçu de l&apos;application
            </p>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Cliquez sur les onglets pour explorer chaque section
            </p>
          </div>
          <DashboardPreview />
        </div>
      </section>

      {/* ── Fonctionnalités ─────────────────────────────────────────── */}
      <section id="fonctionnalites" className="bg-neutral-50 px-6 py-20 dark:bg-neutral-900">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-2xl font-bold sm:text-3xl">Conçu pour les loueurs de boxs</h2>
            <p className="text-neutral-500 dark:text-neutral-400">
              Des outils adaptés à la gestion de multiples unités de stockage.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.titre}
                className="rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-neutral-800 dark:bg-neutral-800/60"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-canard text-white">
                  {f.icon}
                </div>
                <h3 className="mb-2 font-semibold text-neutral-900 dark:text-neutral-100">{f.titre}</h3>
                <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comment ça marche ───────────────────────────────────────── */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 text-center">
            <h2 className="mb-3 text-2xl font-bold sm:text-3xl">Démarrez en 3 étapes</h2>
            <p className="text-neutral-500 dark:text-neutral-400">En ligne en moins de 5 minutes.</p>
          </div>
          <div className="relative grid grid-cols-1 gap-10 sm:grid-cols-3">
            {[
              { n: "1", titre: "Créez votre compte", desc: "Inscription en 2 minutes, aucune carte bancaire requise. 14 jours d'essai complet offerts." },
              { n: "2", titre: "Ajoutez vos biens", desc: "Saisissez vos bâtiments, vos boxs, places ou garages, et vos locataires avec leurs baux." },
              { n: "3", titre: "Gérez depuis le tableau de bord", desc: "Importez vos relevés, suivez les paiements, relancez les impayés. L'essentiel en 15 min/mois." },
            ].map((e, i) => (
              <div key={e.n} className="relative text-center">
                {i < 2 && (
                  <div className="absolute left-1/2 top-6 hidden h-px w-full -translate-y-1/2 bg-gradient-to-r from-brand/30 to-transparent sm:block" style={{ left: "calc(50% + 24px)", width: "calc(100% - 24px)" }} />
                )}
                <div className="relative mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-bold text-white shadow-lg shadow-brand/25">
                  {e.n}
                </div>
                <h3 className="mb-2 font-semibold text-neutral-900 dark:text-neutral-100">{e.titre}</h3>
                <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{e.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-lg bg-brand px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/20 hover:bg-brand-dk transition-colors">
              Créer mon compte gratuitement →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Tarifs ──────────────────────────────────────────────────── */}
      <PricingSection />

      {/* ── FAQ ─────────────────────────────────────────────────────── */}
      <section className="bg-neutral-50 px-6 py-20 dark:bg-neutral-900">
        <div className="mx-auto max-w-2xl">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-2xl font-bold sm:text-3xl">Questions fréquentes</h2>
            <p className="text-neutral-500 dark:text-neutral-400">Tout ce que vous voulez savoir avant de démarrer.</p>
          </div>
          <div className="space-y-2">
            {FAQ_QUESTIONS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-800/60"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-neutral-900 marker:content-none dark:text-neutral-100">
                  {faq.q}
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-transform group-open:rotate-45 dark:bg-neutral-700 dark:text-neutral-400">
                    ＋
                  </span>
                </summary>
                <p className="border-t border-neutral-100 px-5 py-4 text-sm leading-relaxed text-neutral-500 dark:border-neutral-700/50 dark:text-neutral-400">
                  {faq.r}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-nuit px-6 py-20 text-center">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative mx-auto max-w-2xl">
          <div className="mx-auto mb-5 flex justify-center">
            <LogoSVG size={52} />
          </div>
          <h2 className="mb-3 text-3xl font-bold text-white sm:text-4xl">
            Prêt à automatiser votre gestion ?
          </h2>
          <p className="mb-8 text-lg text-white/55">
            Rejoignez les loueurs qui pilotent leur activité sans agence, sans Excel.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-canard px-8 py-4 text-sm font-semibold text-white shadow-xl shadow-canard/20 hover:bg-canard-dk transition-colors"
          >
            Créer mon compte gratuitement →
          </Link>
          <p className="mt-5 text-xs text-white/35">14 jours gratuits · Sans carte bancaire · Sans engagement</p>
        </div>
      </section>
    </div>
  );
}
