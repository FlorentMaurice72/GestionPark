import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Comment fonctionne GestionPark — Tutoriel",
  description:
    "Du compte créé au premier bilan : découvrez les 7 étapes pour gérer vos boxs, places de parking et garages avec GestionPark. Démarrez en 7 minutes.",
};

function Nav() {
  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-neutral-100 bg-white/95 px-6 py-3 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-950/95">
      <Link href="/" className="flex items-center gap-2">
        <svg width="26" height="20" viewBox="0 0 80 60" aria-hidden="true">
          <polygon points="30,4 50,14 30,24 10,14" fill="#20B2AA" />
          <polygon points="10,14 30,24 30,42 10,32" fill="#0097A7" />
          <polygon points="30,24 50,14 50,32 30,42" fill="#0047AB" />
          <polygon points="50,18 62,24 50,30 38,24" fill="#20B2AA" />
          <polygon points="50,30 62,24 62,38 50,44" fill="#0047AB" />
          <circle cx="26" cy="40" r="8" fill="#0097A7" />
          <circle cx="26" cy="40" r="3.5" fill="white" />
          <rect x="32" y="37" width="17" height="5" rx="2" fill="#0097A7" />
        </svg>
        <span
          className="text-sm font-bold tracking-wide text-[#0F2C59] dark:text-white"
          style={{ fontFamily: "var(--font-space-grotesk, sans-serif)" }}
        >
          GESTIONPARK
        </span>
      </Link>
      <div className="flex items-center gap-3">
        <Link href="/tarifs" className="hidden text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 sm:block">
          Tarifs
        </Link>
        <Link href="/login" className="text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100">
          Connexion
        </Link>
        <Link
          href="/signup"
          className="rounded-md px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#0047AB" }}
        >
          Essai gratuit
        </Link>
      </div>
    </nav>
  );
}

const ETAPES = [
  {
    id: "etape-1",
    numero: "01",
    duree: "2 min",
    titre: "Ajouter votre premier entrepôt",
    intro:
      "Renseignez le nom, l'adresse et le type de bien — GestionPark génère automatiquement vos unités et leur numérotation.",
    points: [
      { label: "Nom et adresse", detail: "Un nom court (ex. : « Entrepôt Nord ») et l'adresse complète du site." },
      { label: "Type de bien", detail: "Boxs de stockage, places de parking, garages — choisissez le type et les labels s'adaptent automatiquement." },
      { label: "Génération des unités", detail: "Indiquez le nombre d'unités : GestionPark les crée et les numérote (A01, A02… ou P-1, P-2… selon le type)." },
      { label: "Charges annuelles", detail: "Taxe foncière, assurance, emprunt — saisies une fois, utilisées dans tous les calculs de rendement." },
    ],
    benefice: "Toutes vos unités (boxs, places, garages) au même endroit, avec leur statut (libre / occupé) visible d'un coup d'œil.",
    illustrationId: "bien",
  },
  {
    id: "etape-2",
    numero: "02",
    duree: "3 min",
    titre: "Créer votre premier locataire",
    intro:
      "Coordonnées, unité attribuée, loyer mensuel, dépôt de garantie — tout ce qu'il faut pour démarrer la location.",
    points: [
      { label: "Identité et contact", detail: "Nom, prénom, email et téléphone. L'email servira pour les envois automatiques de quittances." },
      { label: "Unité attribuée", detail: "Sélectionnez un ou plusieurs unités libres parmi votre parc (box, place, garage). Le statut passe automatiquement à « Occupé »." },
      { label: "Loyer et dépôt de garantie", detail: "Montant mensuel, date de début, dépôt de garantie encaissé et préavis applicable." },
      { label: "Date d'entrée", detail: "GestionPark calcule le prorata du premier mois si l'entrée n'est pas le 1er." },
    ],
    benefice: "Coordonnées, contrat et historique de paiement réunis sur une seule fiche — plus de classeur papier.",
    illustrationId: "locataire",
  },
  {
    id: "etape-3",
    numero: "03",
    duree: "10 sec",
    titre: "Enregistrer le premier loyer",
    intro:
      "« Le loyer du mois est-il payé ? » Un bouton, et GestionPark génère la quittance. Il prend le relais pour les mois suivants.",
    points: [
      { label: "Suivi mensuel automatique", detail: "GestionPark crée chaque mois un appel de loyer pour chaque unité occupée, au bon montant." },
      { label: "Quittance en un clic", detail: "Dès le paiement marqué reçu, la quittance PDF est générée et envoyée automatiquement par email." },
      { label: "Détection des impayés", detail: "Si aucun paiement n'est enregistré après le délai configuré, une alerte apparaît dans le tableau de bord." },
      { label: "Paiement partiel", detail: "Enregistrez un montant inférieur — GestionPark suit le solde restant dû mois par mois." },
    ],
    benefice: "Vous savez en un coup d'œil qui a payé, qui est en retard, et combien reste à encaisser ce mois-ci.",
    illustrationId: "loyer",
  },
  {
    id: "etape-4",
    numero: "04",
    duree: "2 min",
    titre: "Importer votre relevé bancaire",
    intro:
      "Téléchargez le CSV de votre banque. GestionPark rapproche automatiquement chaque virement à son loyer — zéro saisie manuelle.",
    points: [
      { label: "Format universel", detail: "Toutes les banques françaises sont supportées. Créez un préréglage une seule fois, réutilisez-le à chaque import." },
      { label: "Rapprochement automatique", detail: "GestionPark analyse les libellés, les montants et les dates pour associer chaque virement au bon locataire et au bon mois." },
      { label: "Validation avant confirmation", detail: "Vérifiez les associations proposées avant de valider. Vous corrigez en cas d'ambiguïté, GestionPark apprend." },
      { label: "Dépenses déductibles", detail: "Importez aussi vos sorties (réparations, entretien) et catégorisez-les — elles alimentent directement votre bilan fiscal." },
    ],
    benefice: "Un import mensuel de 2 minutes remplace des heures de saisie et élimine les erreurs d'attribution.",
    illustrationId: "import",
  },
  {
    id: "etape-5",
    numero: "05",
    duree: "1 min",
    titre: "Activer PilotePark",
    intro:
      "PilotePark, c'est le pilotage automatique de votre parc. Quittances, relances, révision des loyers — activez-les une fois. GestionPark s'en occupe chaque mois, sans que vous ayez à y penser.",
    points: [
      { label: "Quittances automatiques", detail: "Dès qu'un paiement est marqué reçu, la quittance est générée et envoyée par email au locataire — sans manipulation de votre part." },
      { label: "Relances impayés", detail: "Un email de relance est envoyé automatiquement si le loyer n'est pas réglé dans le délai que vous fixez (J+5, J+15…)." },
      { label: "Révision IRL / ICC", detail: "GestionPark calcule la révision annuelle dès publication de l'indice INSEE et vous soumet les nouveaux montants en un clic." },
      { label: "Alertes échéances", detail: "Fin de bail, fin de préavis, renouvellement — vous êtes prévenu au bon moment, sans rien surveiller." },
    ],
    benefice: "Une heure gagnée chaque mois par bien. PilotePark travaille même quand vous n'y pensez plus.",
    illustrationId: "auto",
  },
  {
    id: "etape-6",
    numero: "06",
    duree: "Temps réel",
    titre: "Suivre vos finances",
    intro:
      "Taux d'occupation, rendement brut et net, cash-flow mensuel — tous recalculés à chaque loyer ou dépense enregistré.",
    points: [
      { label: "Tableau de bord financier", detail: "Revenus encaissés, dépenses, résultat net et taux d'occupation du mois en cours — vue instantanée." },
      { label: "Rendement brut et net", detail: "Calculé sur le prix d'achat, les charges et les loyers réels. Mise à jour automatique à chaque variation." },
      { label: "Cash-flow mensuel", detail: "Loyers – mensualité crédit – charges = cash-flow réel. Visible par bien et en consolidé sur tout le parc." },
      { label: "Export comptable", detail: "Export CSV ou PDF de toutes les opérations pour votre expert-comptable ou votre déclaration fiscale." },
    ],
    benefice: "Vous savez en permanence si votre parc performe — sans recalculer à la main ni attendre la fin d'année.",
    illustrationId: "finances",
  },
];

// ─── Illustrations SVG ────────────────────────────────────────────────────────

function IllustrationBien() {
  return (
    <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
      {/* Card */}
      <rect x="20" y="10" width="360" height="220" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Header */}
      <rect x="20" y="10" width="360" height="44" rx="12" fill="#0047AB" />
      <rect x="20" y="38" width="360" height="16" fill="#0047AB" />
      <circle cx="48" cy="32" r="12" fill="rgba(255,255,255,0.15)" />
      <text x="48" y="37" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">GP</text>
      <text x="70" y="30" fill="white" fontSize="13" fontWeight="600">Nouvel entrepôt</text>
      <text x="70" y="45" fill="rgba(255,255,255,0.7)" fontSize="10">Étape 1 sur 2</text>
      {/* Form fields */}
      <text x="40" y="80" fill="#6B7280" fontSize="10">Nom du bien</text>
      <rect x="40" y="86" width="200" height="28" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      <text x="52" y="104" fill="#0F2C59" fontSize="11">Entrepôt Nord — Zone A</text>
      <text x="40" y="132" fill="#6B7280" fontSize="10">Adresse</text>
      <rect x="40" y="138" width="320" height="28" rx="6" fill="#F8FAFC" stroke="#0047AB" strokeWidth="1.5" />
      <text x="52" y="156" fill="#0F2C59" fontSize="11">12 rue des Artisans, 69003 Lyon</text>
      {/* Box count */}
      <text x="40" y="186" fill="#6B7280" fontSize="10">Nombre d&apos;unités</text>
      <rect x="40" y="192" width="80" height="28" rx="6" fill="#EFF6FF" stroke="#0047AB" strokeWidth="1.5" />
      <text x="80" y="210" textAnchor="middle" fill="#0047AB" fontSize="14" fontWeight="700">24</text>
      {/* Box grid preview */}
      {[0,1,2,3,4,5].map((i) => (
        <rect key={i} x={160 + (i % 3) * 38} y={192 + Math.floor(i / 3) * 16} width="30" height="12" rx="3"
          fill={i < 4 ? "#DCFCE7" : "#F1F5F9"} stroke={i < 4 ? "#86EFAC" : "#E2E8F0"} strokeWidth="1" />
      ))}
      {[0,1,2,3].map((i) => (
        <text key={i} x={175 + (i % 3) * 38} y={201 + Math.floor(i / 3) * 16} fill="#16A34A" fontSize="8" textAnchor="middle">A0{i+1}</text>
      ))}
    </svg>
  );
}

function IllustrationLocataire() {
  return (
    <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
      <rect x="20" y="10" width="360" height="220" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="20" y="10" width="360" height="44" rx="12" fill="#0047AB" />
      <rect x="20" y="38" width="360" height="16" fill="#0047AB" />
      <text x="40" y="37" fill="white" fontSize="13" fontWeight="600">Nouveau locataire</text>
      {/* Avatar */}
      <circle cx="340" cy="32" r="16" fill="rgba(255,255,255,0.2)" />
      <circle cx="340" cy="28" r="6" fill="rgba(255,255,255,0.6)" />
      <ellipse cx="340" cy="40" rx="10" ry="6" fill="rgba(255,255,255,0.4)" />
      {/* Fields */}
      <text x="40" y="76" fill="#6B7280" fontSize="10">Prénom &amp; Nom</text>
      <rect x="40" y="82" width="150" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      <text x="52" y="98" fill="#0F2C59" fontSize="11">Martin Lefebvre</text>
      <text x="210" y="76" fill="#6B7280" fontSize="10">Email</text>
      <rect x="210" y="82" width="150" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      <text x="222" y="98" fill="#0F2C59" fontSize="11">m.lefebvre@…</text>
      {/* Box selector */}
      <text x="40" y="126" fill="#6B7280" fontSize="10">Box attribué</text>
      <rect x="40" y="132" width="80" height="26" rx="5" fill="#EFF6FF" stroke="#0047AB" strokeWidth="1.5" />
      <text x="80" y="148" textAnchor="middle" fill="#0047AB" fontSize="11" fontWeight="600">Box A03</text>
      <rect x="130" y="132" width="80" height="26" rx="5" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
      <text x="170" y="148" textAnchor="middle" fill="#94A3B8" fontSize="11">+ Ajouter</text>
      {/* Loyer */}
      <text x="40" y="176" fill="#6B7280" fontSize="10">Loyer mensuel (€)</text>
      <rect x="40" y="182" width="100" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      <text x="90" y="198" textAnchor="middle" fill="#0F2C59" fontSize="12" fontWeight="600">120,00</text>
      <text x="160" y="176" fill="#6B7280" fontSize="10">Dépôt de garantie (€)</text>
      <rect x="160" y="182" width="100" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      <text x="210" y="198" textAnchor="middle" fill="#0F2C59" fontSize="12">240,00</text>
      {/* CTA */}
      <rect x="280" y="182" width="100" height="26" rx="5" fill="#0047AB" />
      <text x="330" y="198" textAnchor="middle" fill="white" fontSize="11" fontWeight="600">Créer →</text>
    </svg>
  );
}

function IllustrationLoyer() {
  return (
    <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
      <rect x="20" y="10" width="360" height="220" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Stats row */}
      <rect x="20" y="10" width="114" height="70" rx="8" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1" />
      <text x="77" y="34" textAnchor="middle" fill="#6B7280" fontSize="9">Encaissé</text>
      <text x="77" y="56" textAnchor="middle" fill="#0047AB" fontSize="20" fontWeight="700">1 440</text>
      <text x="77" y="72" textAnchor="middle" fill="#6B7280" fontSize="9">€</text>
      <rect x="143" y="10" width="114" height="70" rx="8" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1" />
      <text x="200" y="34" textAnchor="middle" fill="#6B7280" fontSize="9">En attente</text>
      <text x="200" y="56" textAnchor="middle" fill="#EA580C" fontSize="20" fontWeight="700">240</text>
      <text x="200" y="72" textAnchor="middle" fill="#6B7280" fontSize="9">€</text>
      <rect x="266" y="10" width="114" height="70" rx="8" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="1" />
      <text x="323" y="34" textAnchor="middle" fill="#6B7280" fontSize="9">Taux paiement</text>
      <text x="323" y="56" textAnchor="middle" fill="#16A34A" fontSize="20" fontWeight="700">86%</text>
      <text x="323" y="72" textAnchor="middle" fill="#6B7280" fontSize="9">ce mois</text>
      {/* Table header */}
      <rect x="20" y="88" width="360" height="22" fill="#F8FAFC" />
      <text x="36" y="102" fill="#94A3B8" fontSize="10">Locataire</text>
      <text x="180" y="102" fill="#94A3B8" fontSize="10">Box</text>
      <text x="250" y="102" fill="#94A3B8" fontSize="10">Loyer</text>
      <text x="320" y="102" fill="#94A3B8" fontSize="10">Statut</text>
      {/* Rows */}
      {[
        { nom: "M. Lefebvre", box: "A03", loyer: "120 €", statut: "Payé", color: "#16A34A", bg: "#F0FDF4" },
        { nom: "Mme Dupont", box: "B01", loyer: "95 €", statut: "Payé", color: "#16A34A", bg: "#F0FDF4" },
        { nom: "SARL Atelier", box: "A07", loyer: "240 €", statut: "Impayé", color: "#DC2626", bg: "#FEF2F2" },
        { nom: "M. Garcia", box: "C02", loyer: "110 €", statut: "Payé", color: "#16A34A", bg: "#F0FDF4" },
      ].map((row, i) => (
        <g key={i}>
          <rect x="20" y={110 + i * 28} width="360" height="27" fill={i % 2 === 0 ? "white" : "#FAFAFA"} />
          <text x="36" y={128 + i * 28} fill="#0F2C59" fontSize="11">{row.nom}</text>
          <rect x="174" y={114 + i * 28} width="36" height="16" rx="4" fill="#EFF6FF" />
          <text x="192" y={126 + i * 28} textAnchor="middle" fill="#0047AB" fontSize="10" fontWeight="600">{row.box}</text>
          <text x="250" y={128 + i * 28} fill="#374151" fontSize="11">{row.loyer}</text>
          <rect x="306" y={114 + i * 28} width="58" height="16" rx="8" fill={row.bg} />
          <text x="335" y={126 + i * 28} textAnchor="middle" fill={row.color} fontSize="9" fontWeight="600">{row.statut}</text>
        </g>
      ))}
    </svg>
  );
}

function IllustrationImport() {
  return (
    <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
      <rect x="20" y="10" width="360" height="220" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Steps bar */}
      <rect x="40" y="20" width="320" height="30" rx="8" fill="#F1F5F9" />
      {[0,1,2].map((i) => (
        <g key={i}>
          <circle cx={80 + i * 120} cy="35" r="12" fill={i === 1 ? "#0047AB" : i === 0 ? "#0097A7" : "#E2E8F0"} />
          <text x={80 + i * 120} y="39" textAnchor="middle" fill={i < 2 ? "white" : "#94A3B8"} fontSize="10" fontWeight="700">{i + 1}</text>
        </g>
      ))}
      <text x="80" y="62" textAnchor="middle" fill="#0097A7" fontSize="9">Chargement</text>
      <text x="200" y="62" textAnchor="middle" fill="#0047AB" fontSize="9" fontWeight="600">Vérification</text>
      <text x="320" y="62" textAnchor="middle" fill="#94A3B8" fontSize="9">Confirmation</text>
      {/* Matching lines */}
      <text x="40" y="88" fill="#6B7280" fontSize="10" fontWeight="600">Rapprochements détectés (4/5)</text>
      {[
        { lib: "Virt. LEFEBVRE M 120€", nom: "M. Lefebvre — Box A03", ok: true },
        { lib: "Virt. DUPONT C 95€", nom: "Mme Dupont — Box B01", ok: true },
        { lib: "Prélèv. SARL ATELIER 240", nom: "SARL Atelier — Box A07", ok: true },
        { lib: "Virt. GARCIA J 110€", nom: "M. Garcia — Box C02", ok: true },
        { lib: "Virt. CHEN W 85€", nom: "⚠ Association manuelle", ok: false },
      ].map((row, i) => (
        <g key={i}>
          <rect x="20" y={96 + i * 26} width="165" height="22" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
          <text x="30" y={111 + i * 26} fill="#374151" fontSize="8.5">{row.lib}</text>
          <line x1="188" y1={107 + i * 26} x2="212" y2={107 + i * 26} stroke={row.ok ? "#0097A7" : "#F59E0B"} strokeWidth="1.5" strokeDasharray={row.ok ? "0" : "3,2"} />
          <polygon points={`${208},${102 + i * 26} ${213},${107 + i * 26} ${208},${112 + i * 26}`} fill={row.ok ? "#0097A7" : "#F59E0B"} />
          <rect x="215" y={96 + i * 26} width="165" height="22" rx="4" fill={row.ok ? "#F0FDF4" : "#FFFBEB"} stroke={row.ok ? "#86EFAC" : "#FCD34D"} strokeWidth="1" />
          <text x="225" y={111 + i * 26} fill={row.ok ? "#16A34A" : "#92400E"} fontSize="8.5">{row.nom}</text>
        </g>
      ))}
    </svg>
  );
}

function IllustrationAuto() {
  return (
    <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
      <rect x="20" y="10" width="360" height="220" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="20" y="10" width="136" height="22" rx="6" fill="#0047AB" />
      <text x="88" y="25" textAnchor="middle" fill="white" fontSize="11" fontWeight="800">✦ PilotePark</text>
      <text x="40" y="54" fill="#6B7280" fontSize="10">Pilotage automatique activé</text>
      {[
        { titre: "Quittances automatiques", sous: "Envoyées dès réception du loyer", actif: true, color: "#0047AB" },
        { titre: "Relances impayés", sous: "Email J+5 et J+15 après échéance", actif: true, color: "#0097A7" },
        { titre: "Révision IRL / ICC", sous: "Calcul dès publication INSEE", actif: true, color: "#20B2AA" },
        { titre: "Alertes fins de bail", sous: "Prévenu 60 j avant l'échéance", actif: false, color: "#64748B" },
      ].map((item, i) => (
        <g key={i}>
          <rect x="20" y={68 + i * 42} width="360" height="38" rx="8"
            fill={item.actif ? (i % 2 === 0 ? "#F8FAFF" : "white") : "#FAFAFA"}
            stroke={item.actif ? "#BFDBFE" : "#E2E8F0"} strokeWidth="1" />
          {/* Toggle */}
          <rect x="334" y={79 + i * 42} width="32" height="16" rx="8" fill={item.actif ? item.color : "#E2E8F0"} />
          <circle cx={item.actif ? 357 : 343} cy={87 + i * 42} r="6" fill="white" />
          {/* Icon dot */}
          <circle cx="40" cy={87 + i * 42} r="5" fill={item.actif ? item.color : "#E2E8F0"} />
          <text x="54" y={84 + i * 42} fill={item.actif ? "#0F2C59" : "#94A3B8"} fontSize="11" fontWeight="600">{item.titre}</text>
          <text x="54" y={97 + i * 42} fill="#94A3B8" fontSize="9">{item.sous}</text>
        </g>
      ))}
      {/* Activity badge */}
      <rect x="40" y="238" width="0" height="0" />
    </svg>
  );
}

function IllustrationFinances() {
  return (
    <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
      <rect x="20" y="10" width="360" height="220" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* KPI row */}
      {[
        { label: "Revenus / mois", val: "2 160 €", trend: "+3,2%", tcolor: "#16A34A", bg: "#F0FDF4" },
        { label: "Cash-flow net", val: "890 €", trend: "+12%", tcolor: "#16A34A", bg: "#EFF6FF" },
        { label: "Taux d'occupation", val: "91,7%", trend: "-", tcolor: "#6B7280", bg: "#F8FAFC" },
      ].map((kpi, i) => (
        <g key={i}>
          <rect x={28 + i * 118} y="18" width="108" height="52" rx="8" fill={kpi.bg} />
          <text x={82 + i * 118} y="36" textAnchor="middle" fill="#6B7280" fontSize="8.5">{kpi.label}</text>
          <text x={82 + i * 118} y="56" textAnchor="middle" fill="#0F2C59" fontSize="14" fontWeight="700">{kpi.val}</text>
          <text x={82 + i * 118} y="66" textAnchor="middle" fill={kpi.tcolor} fontSize="8">{kpi.trend}</text>
        </g>
      ))}
      {/* Bar chart */}
      <text x="40" y="92" fill="#6B7280" fontSize="10">Revenus mensuels (€)</text>
      {[1800, 2100, 1950, 2160, 2160, 2040].map((v, i) => {
        const h = (v / 2400) * 80;
        const x = 40 + i * 54;
        const months = ["Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];
        return (
          <g key={i}>
            <rect x={x} y={180 - h} width="38" height={h} rx="4"
              fill={i === 5 ? "#0047AB" : i === 3 || i === 4 ? "#0097A7" : "#BFDBFE"} />
            <text x={x + 19} y="196" textAnchor="middle" fill="#94A3B8" fontSize="8">{months[i]}</text>
          </g>
        );
      })}
      {/* Rendement badge */}
      <rect x="280" y="100" width="90" height="52" rx="8" fill="#0F2C59" />
      <text x="325" y="118" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="9">Rendement net</text>
      <text x="325" y="138" textAnchor="middle" fill="white" fontSize="18" fontWeight="700">7,4%</text>
      <text x="325" y="150" textAnchor="middle" fill="#20B2AA" fontSize="8">▲ 0,3 pts</text>
    </svg>
  );
}

const ILLUSTRATIONS: Record<string, React.ReactNode> = {
  bien: <IllustrationBien />,
  locataire: <IllustrationLocataire />,
  loyer: <IllustrationLoyer />,
  import: <IllustrationImport />,
  auto: <IllustrationAuto />,
  finances: <IllustrationFinances />,
};

export default function TutorielPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <Nav />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="border-b border-neutral-100 bg-gradient-to-b from-[#F4F8FF] to-white px-6 py-16 text-center dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950">
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-medium text-[#0047AB] dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 1L8.8 5.2L13.4 5.5L10 8.6L11 13.2L7 10.8L3 13.2L4 8.6L0.6 5.5L5.2 5.2L7 1Z" fill="currentColor" />
            </svg>
            Tutoriel · 6 étapes · démarrez en 7 minutes
          </div>
          <h1
            className="mb-4 text-4xl font-extrabold tracking-tight text-[#0F2C59] dark:text-white sm:text-5xl"
            style={{ fontFamily: "var(--font-space-grotesk, sans-serif)" }}
          >
            Comment fonctionne<br />
            <span style={{ color: "#0047AB" }}>GestionPark&nbsp;?</span>
          </h1>
          <p className="mb-8 text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
            Du compte créé à votre premier bilan financier&nbsp;: voici tout le parcours,
            étape par étape. Les 3 premières suffisent pour démarrer.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="rounded-lg px-6 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#0047AB" }}
            >
              Créer un compte gratuit →
            </Link>
            <Link
              href="#etape-1"
              className="rounded-lg border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Voir les 6 étapes
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-6 text-xs text-neutral-500 dark:text-neutral-500">
            <span className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="5" stroke="#16A34A" strokeWidth="1.5"/><path d="M3.5 6L5.5 8L8.5 4.5" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round"/></svg>
              14 jours d&apos;essai gratuit
            </span>
            <span className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="5" stroke="#16A34A" strokeWidth="1.5"/><path d="M3.5 6L5.5 8L8.5 4.5" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round"/></svg>
              Sans carte bancaire
            </span>
            <span className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="5" stroke="#16A34A" strokeWidth="1.5"/><path d="M3.5 6L5.5 8L8.5 4.5" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round"/></svg>
              Données hébergées en France
            </span>
          </div>
        </div>
      </section>

      {/* ── Aperçu des 6 étapes ───────────────────────────────────────────── */}
      <section className="border-b border-neutral-100 px-6 py-12 dark:border-neutral-800">
        <div className="mx-auto max-w-4xl">
          <p className="mb-6 text-center text-sm font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
            Les 6 étapes en un coup d&apos;œil
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ETAPES.map((e, i) => (
              <a
                key={e.id}
                href={`#${e.id}`}
                className="group flex flex-col rounded-xl border border-neutral-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-blue-700"
              >
                <span className="mb-2 text-xs font-bold tracking-widest text-neutral-400 dark:text-neutral-500">
                  ÉTAPE {e.numero}
                </span>
                <span className="mb-1 flex-1 text-sm font-semibold leading-snug text-[#0F2C59] group-hover:text-[#0047AB] dark:text-neutral-200 dark:group-hover:text-blue-400">
                  {e.titre}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M5 3V5.5L6.5 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                  {e.duree}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Étapes détaillées ─────────────────────────────────────────────── */}
      <section className="px-6 py-8">
        <div className="mx-auto max-w-5xl">
          {ETAPES.map((e, i) => (
            <div
              key={e.id}
              id={e.id}
              className="scroll-mt-20 py-14 first:pt-6"
            >
              {/* Separator between steps */}
              {i > 0 && (
                <div className="mb-14 flex items-center gap-4">
                  <div className="flex-1 border-t border-neutral-100 dark:border-neutral-800" />
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900">
                    <svg width="10" height="12" viewBox="0 0 10 12" fill="none" aria-hidden="true">
                      <path d="M5 1V11M5 11L1.5 7.5M5 11L8.5 7.5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="flex-1 border-t border-neutral-100 dark:border-neutral-800" />
                </div>
              )}

              <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
                {/* Content */}
                <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                  <div className="mb-5 flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-sm font-black text-white"
                      style={{ backgroundColor: "#0047AB" }}
                    >
                      {e.numero}
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                        <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.2"/>
                        <path d="M5 3V5.5L6.5 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                      </svg>
                      {e.duree}
                    </span>
                  </div>

                  <h2
                    className="mb-3 text-2xl font-extrabold text-[#0F2C59] dark:text-white sm:text-3xl"
                    style={{ fontFamily: "var(--font-space-grotesk, sans-serif)" }}
                  >
                    {e.titre}
                  </h2>
                  <p className="mb-6 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {e.intro}
                  </p>

                  <ul className="mb-6 space-y-3">
                    {e.points.map((pt, j) => (
                      <li key={j} className="flex gap-3">
                        <div
                          className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: "#EFF6FF" }}
                        >
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                            <path d="M2 5L4 7L8 3" stroke="#0047AB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-[#0F2C59] dark:text-neutral-200">
                            {pt.label}&nbsp;—&nbsp;
                          </span>
                          <span className="text-sm text-neutral-600 dark:text-neutral-400">{pt.detail}</span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div
                    className="rounded-xl border-l-4 p-4"
                    style={{ borderColor: "#0097A7", backgroundColor: "#F0FDFC" }}
                  >
                    <p className="text-sm font-semibold" style={{ color: "#0F766E" }}>
                      Bénéfice clé
                    </p>
                    <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">{e.benefice}</p>
                  </div>
                </div>

                {/* Illustration */}
                <div className={`rounded-2xl border border-neutral-200 bg-neutral-50 p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
                  {ILLUSTRATIONS[e.illustrationId]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA final ─────────────────────────────────────────────────────── */}
      <section className="px-6 py-20">
        <div
          className="mx-auto max-w-3xl rounded-2xl px-8 py-14 text-center text-white"
          style={{ background: "linear-gradient(135deg, #0F2C59 0%, #0047AB 60%, #0097A7 100%)" }}
        >
          <h2
            className="mb-4 text-3xl font-extrabold"
            style={{ fontFamily: "var(--font-space-grotesk, sans-serif)" }}
          >
            Prêt à démarrer&nbsp;?
          </h2>
          <p className="mb-8 text-lg leading-relaxed text-blue-100">
            Les 3 premières étapes prennent 5 minutes. Vos boxs, places de parking, garages, locataires et loyers
            au même endroit — dès aujourd&apos;hui.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/signup"
              className="rounded-lg bg-white px-8 py-3.5 text-sm font-bold text-[#0047AB] shadow-lg transition-opacity hover:opacity-90"
            >
              Créer mon compte gratuit →
            </Link>
            <Link
              href="/tarifs"
              className="rounded-lg border border-white/30 px-8 py-3.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/10"
            >
              Voir les tarifs
            </Link>
          </div>
          <p className="mt-6 text-xs text-blue-200">
            14 jours d&apos;essai gratuit · Sans carte bancaire · Sans engagement
          </p>
        </div>
      </section>

      {/* ── Footer minimal ────────────────────────────────────────────────── */}
      <footer className="border-t border-neutral-100 px-6 py-8 dark:border-neutral-800">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="/" className="flex items-center gap-2">
            <svg width="22" height="17" viewBox="0 0 80 60" aria-hidden="true">
              <polygon points="30,4 50,14 30,24 10,14" fill="#20B2AA" />
              <polygon points="10,14 30,24 30,42 10,32" fill="#0097A7" />
              <polygon points="30,24 50,14 50,32 30,42" fill="#0047AB" />
            </svg>
            <span className="text-sm font-bold tracking-wide text-[#0F2C59] dark:text-white">GESTIONPARK</span>
          </Link>
          <nav className="flex flex-wrap justify-center gap-4 text-xs text-neutral-500 dark:text-neutral-500">
            <Link href="/tarifs" className="hover:text-neutral-800 dark:hover:text-neutral-300">Tarifs</Link>
            <Link href="/blog" className="hover:text-neutral-800 dark:hover:text-neutral-300">Blog</Link>
            <Link href="/cgu" className="hover:text-neutral-800 dark:hover:text-neutral-300">CGU</Link>
            <Link href="/confidentialite" className="hover:text-neutral-800 dark:hover:text-neutral-300">Confidentialité</Link>
          </nav>
          <p className="text-xs text-neutral-400 dark:text-neutral-600">
            © {new Date().getFullYear()} GestionPark
          </p>
        </div>
      </footer>
    </div>
  );
}
