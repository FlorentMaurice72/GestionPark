"use client";

import { useState, useTransition } from "react";
import { creerLocationExpress, type ExpressActionState } from "@/lib/locations/express-actions";
import type { BoxesVacantsGroupe, LocataireActifSimple } from "@/lib/locataires/data";
import { calculerProrataAvecMode, calculerDepotGarantieDefaut, type ModeProrata } from "@/lib/locations/calculs";

const cls =
  "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:ring-neutral-100";
const lbl = "mb-1 block text-xs font-medium text-neutral-500 uppercase tracking-wide";

interface LotSelectionne {
  boxId: number;
  bienNom: string;
  boxNumero: string;
  superficie: number;
  loyer: string;
}

interface NouveauLocataire {
  nom: string;
  prenom: string;
  societe: string;
  email: string;
  telephone: string;
}

const ETAPES = ["Locataire & Lots", "Dates & Conditions", "Validation"];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function EntreeExpressWizard({
  bienGroupes,
  locatairesActifs,
  boxIdPreselectionne,
}: {
  bienGroupes: BoxesVacantsGroupe[];
  locatairesActifs: LocataireActifSimple[];
  boxIdPreselectionne?: number | null;
}) {
  const [etape, setEtape] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Étape 1 — locataire
  const [modeLocataire, setModeLocataire] = useState<"existant" | "nouveau">("nouveau");
  const [locataireId, setLocataireId] = useState<number | null>(null);
  const [recherche, setRecherche] = useState("");
  const [nouveau, setNouv] = useState<NouveauLocataire>({
    nom: "", prenom: "", societe: "", email: "", telephone: "",
  });

  // Étape 1 — lots
  const [lots, setLots] = useState<LotSelectionne[]>(() => {
    if (!boxIdPreselectionne) return [];
    for (const bien of bienGroupes) {
      const box = bien.boxes.find((b) => b.id === boxIdPreselectionne);
      if (box) {
        return [{ boxId: box.id, bienNom: bien.bienNom, boxNumero: box.numero, superficie: box.superficie, loyer: "" }];
      }
    }
    return [];
  });

  // Étape 2
  const [dateEntree, setDateEntree] = useState(todayISO());
  const [modeProrata, setModeProrata] = useState<ModeProrata>("calcule");
  const [depotGarantie, setDepotGarantie] = useState("");
  const [depotAutoCalcule, setDepotAutoCalcule] = useState(true);
  const [codeAcces, setCodeAcces] = useState("");
  const [numeroBadge, setNumeroBadge] = useState("");
  const [typeBail, setTypeBail] = useState("bail_box");
  const [termeLoyerType, setTermeLoyerType] = useState("a_echoir");
  const [moyenPaiement, setMoyenPaiement] = useState("virement");
  const [renouvellementAuto, setRenouvellementAuto] = useState(true);

  // Étape 3
  const [envoyerEmail, setEnvoyerEmail] = useState(false);
  const [relanceActive, setRelanceActive] = useState(true);
  const [avisLoyerAuto, setAvisLoyerAuto] = useState(true);
  const [quittanceAuto, setQuittanceAuto] = useState(true);

  function majLoyer(boxId: number, valeur: string) {
    setLots((prev) =>
      prev.map((l) => (l.boxId === boxId ? { ...l, loyer: valeur } : l))
    );
    if (depotAutoCalcule) {
      const loyersNum = lots.map((l) => (l.boxId === boxId ? Number(valeur) : Number(l.loyer))).filter((n) => n > 0);
      setDepotGarantie(String(calculerDepotGarantieDefaut(loyersNum)));
    }
  }

  function toggleLot(bienNom: string, box: { id: number; numero: string; superficie: number }) {
    setLots((prev) => {
      const existe = prev.find((l) => l.boxId === box.id);
      let prochains: LotSelectionne[];
      if (existe) {
        prochains = prev.filter((l) => l.boxId !== box.id);
      } else {
        prochains = [...prev, { boxId: box.id, bienNom, boxNumero: box.numero, superficie: box.superficie, loyer: "" }];
      }
      if (depotAutoCalcule) {
        const loyersNum = prochains.map((l) => Number(l.loyer)).filter((n) => n > 0);
        setDepotGarantie(String(calculerDepotGarantieDefaut(loyersNum)));
      }
      return prochains;
    });
  }

  const locatairesFiltres = locatairesActifs.filter((l) => {
    if (!recherche.trim()) return true;
    const q = recherche.toLowerCase();
    return (
      l.nom.toLowerCase().includes(q) ||
      l.prenom.toLowerCase().includes(q) ||
      (l.societe ?? "").toLowerCase().includes(q)
    );
  });

  const loyersNum = lots.map((l) => Number(l.loyer)).filter((n) => n > 0);
  const prorataTotal = lots.reduce((s, l) => {
    const loyer = Number(l.loyer);
    if (!loyer) return s;
    return s + calculerProrataAvecMode(loyer, new Date(dateEntree), modeProrata);
  }, 0);

  function valider(): boolean {
    setErreur(null);
    if (etape === 0) {
      if (modeLocataire === "nouveau") {
        if (!nouveau.nom.trim()) { setErreur("Nom requis."); return false; }
        if (!nouveau.prenom.trim()) { setErreur("Prénom requis."); return false; }
      } else {
        if (!locataireId) { setErreur("Sélectionnez un locataire."); return false; }
      }
      if (lots.length === 0) { setErreur("Sélectionnez au moins un lot."); return false; }
    }
    if (etape === 1) {
      if (!dateEntree) { setErreur("Date d'entrée requise."); return false; }
      if (lots.some((l) => !l.loyer || Number(l.loyer) <= 0)) {
        setErreur("Renseignez le loyer pour chaque lot sélectionné."); return false;
      }
      if (depotGarantie === "" || Number(depotGarantie) < 0) {
        setErreur("Dépôt de garantie invalide."); return false;
      }
    }
    return true;
  }

  function suivant() {
    if (valider()) setEtape((e) => e + 1);
  }

  function precedent() {
    setEtape((e) => e - 1);
    setErreur(null);
  }

  function soumettre() {
    if (!valider()) return;
    startTransition(async () => {
      const fd = new FormData();
      if (modeLocataire === "existant" && locataireId) {
        fd.set("locataireId", String(locataireId));
      } else {
        fd.set("nom", nouveau.nom);
        fd.set("prenom", nouveau.prenom);
        fd.set("societe", nouveau.societe);
        fd.set("email", nouveau.email);
        fd.set("telephone", nouveau.telephone);
      }
      for (const lot of lots) {
        fd.append("boxId", String(lot.boxId));
        fd.append("loyer", lot.loyer);
      }
      fd.set("dateEntree", dateEntree);
      fd.set("modeProrata", modeProrata);
      fd.set("depotGarantie", depotGarantie);
      fd.set("codeAcces", codeAcces);
      fd.set("numeroBadge", numeroBadge);
      fd.set("typeBail", typeBail);
      fd.set("termeLoyerType", termeLoyerType);
      fd.set("moyenPaiement", moyenPaiement);
      fd.set("renouvellementAuto", String(renouvellementAuto));
      fd.set("relanceActive", String(relanceActive));
      fd.set("avisLoyerAuto", String(avisLoyerAuto));
      fd.set("quittanceAuto", String(quittanceAuto));
      fd.set("envoyerEmail", String(envoyerEmail));

      const res: ExpressActionState = await creerLocationExpress({ success: false }, fd);
      if (!res.success) setErreur(res.error ?? "Erreur inconnue.");
    });
  }

  const locataireSelectionne = locataireId
    ? locatairesActifs.find((l) => l.id === locataireId)
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Barre de progression */}
      <div className="flex items-center gap-1 sm:gap-2">
        {ETAPES.map((titre, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                i < etape
                  ? "bg-green-500 text-white"
                  : i === etape
                  ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                  : "bg-neutral-200 text-neutral-400 dark:bg-neutral-800"
              }`}
            >
              {i < etape ? "✓" : i + 1}
            </div>
            <span className={`hidden text-xs sm:block ${i === etape ? "font-medium text-neutral-900 dark:text-neutral-100" : "text-neutral-400"}`}>
              {titre}
            </span>
          </div>
        ))}
      </div>

      {/* Contenu */}
      <div className="min-h-[320px] rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">

        {/* ── Étape 1 ── */}
        {etape === 0 && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="mb-3 text-base font-semibold text-neutral-900 dark:text-neutral-100">Locataire</h2>
              <div className="mb-3 flex gap-2">
                {(["nouveau", "existant"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setModeLocataire(m); setErreur(null); }}
                    className={`rounded-md border px-3 py-1.5 text-sm ${
                      modeLocataire === m
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                        : "border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    {m === "nouveau" ? "Nouveau locataire" : "Locataire existant"}
                  </button>
                ))}
              </div>

              {modeLocataire === "existant" ? (
                <div className="flex flex-col gap-3">
                  <input
                    placeholder="Rechercher par nom, prénom ou société…"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    className={cls}
                  />
                  <div className="max-h-48 overflow-y-auto rounded-md border border-neutral-200 dark:border-neutral-700">
                    {locatairesFiltres.length === 0 ? (
                      <p className="p-3 text-sm text-neutral-400">Aucun résultat</p>
                    ) : (
                      locatairesFiltres.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setLocataireId(l.id)}
                          className={`w-full px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800 ${
                            locataireId === l.id ? "bg-neutral-100 font-medium dark:bg-neutral-800" : ""
                          }`}
                        >
                          {l.prenom} {l.nom}{l.societe ? ` · ${l.societe}` : ""}
                          {l.email !== "-" && <span className="ml-2 text-xs text-neutral-400">{l.email}</span>}
                        </button>
                      ))
                    )}
                  </div>
                  {locataireSelectionne && (
                    <p className="rounded-md bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                      ✓ {locataireSelectionne.prenom} {locataireSelectionne.nom}
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={lbl}>Nom *</label>
                    <input value={nouveau.nom} onChange={(e) => setNouv((p) => ({ ...p, nom: e.target.value }))} className={cls} autoFocus />
                  </div>
                  <div>
                    <label className={lbl}>Prénom *</label>
                    <input value={nouveau.prenom} onChange={(e) => setNouv((p) => ({ ...p, prenom: e.target.value }))} className={cls} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={lbl}>Société (optionnel)</label>
                    <input value={nouveau.societe} onChange={(e) => setNouv((p) => ({ ...p, societe: e.target.value }))} className={cls} />
                  </div>
                  <div>
                    <label className={lbl}>Email</label>
                    <input type="email" value={nouveau.email} onChange={(e) => setNouv((p) => ({ ...p, email: e.target.value }))} className={cls} />
                  </div>
                  <div>
                    <label className={lbl}>Téléphone</label>
                    <input value={nouveau.telephone} onChange={(e) => setNouv((p) => ({ ...p, telephone: e.target.value }))} className={cls} />
                  </div>
                </div>
              )}
            </div>

            <div>
              <h2 className="mb-3 text-base font-semibold text-neutral-900 dark:text-neutral-100">Lots à louer</h2>
              {bienGroupes.length === 0 ? (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  Aucun lot vacant disponible. Ajoutez d&apos;abord un bien avec des lots.
                </p>
              ) : (
                <div className="flex flex-col gap-4">
                  {bienGroupes.map((bien) => (
                    <div key={bien.bienId}>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        {bien.bienNom}
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {bien.boxes.map((box) => {
                          const selectionne = lots.some((l) => l.boxId === box.id);
                          return (
                            <button
                              key={box.id}
                              type="button"
                              onClick={() => toggleLot(bien.bienNom, box)}
                              className={`rounded-lg border-2 p-3 text-left text-sm transition-all ${
                                selectionne
                                  ? "border-neutral-900 bg-neutral-50 dark:border-neutral-100 dark:bg-neutral-800"
                                  : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-700"
                              }`}
                            >
                              <span className="font-medium">Box {box.numero}</span>
                              <br />
                              <span className="text-xs text-neutral-400">{box.superficie.toFixed(1)} m²</span>
                              {selectionne && <span className="ml-1 text-xs text-green-600"> ✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {lots.length > 0 && (
                <div className="mt-4 flex flex-col gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Loyer par lot (€/mois)</p>
                  {lots.map((lot) => (
                    <div key={lot.boxId} className="flex items-center gap-3">
                      <span className="w-24 text-sm text-neutral-600">{lot.bienNom} · Box {lot.boxNumero}</span>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="ex. 80"
                        value={lot.loyer}
                        onChange={(e) => majLoyer(lot.boxId, e.target.value)}
                        className={`w-32 ${cls}`}
                      />
                      <span className="text-xs text-neutral-400">€/mois</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Étape 2 ── */}
        {etape === 1 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">Dates & conditions financières</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={lbl}>Date d&apos;entrée *</label>
                <input
                  type="date"
                  value={dateEntree}
                  onChange={(e) => setDateEntree(e.target.value)}
                  className={cls}
                />
              </div>

              <div>
                <label className={lbl}>Type de bail</label>
                <select value={typeBail} onChange={(e) => setTypeBail(e.target.value)} className={cls}>
                  <option value="bail_box">Box de stockage</option>
                  <option value="bail_garage">Garage</option>
                  <option value="bail_entrepot">Entrepôt</option>
                  <option value="bail_commercial">Local commercial</option>
                </select>
              </div>

              <div>
                <label className={lbl}>Terme du loyer</label>
                <select value={termeLoyerType} onChange={(e) => setTermeLoyerType(e.target.value)} className={cls}>
                  <option value="a_echoir">À échoir (début de mois)</option>
                  <option value="terme_echu">Échu (fin de mois)</option>
                </select>
              </div>

              <div>
                <label className={lbl}>Moyen de paiement</label>
                <select value={moyenPaiement} onChange={(e) => setMoyenPaiement(e.target.value)} className={cls}>
                  <option value="virement">Virement bancaire</option>
                  <option value="prelevement">Prélèvement automatique</option>
                  <option value="cheque">Chèque</option>
                  <option value="especes">Espèces</option>
                </select>
              </div>
            </div>

            {/* Prorata */}
            <div>
              <label className={lbl}>Premier mois — prorata</label>
              <div className="flex gap-2">
                {(["calcule", "mois_complet", "offert"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeProrata(m)}
                    className={`rounded-md border px-3 py-1.5 text-sm ${
                      modeProrata === m
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                        : "border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    {m === "calcule" ? "Calculé" : m === "mois_complet" ? "Loyer plein" : "Offert (0 €)"}
                  </button>
                ))}
              </div>
              {loyersNum.length > 0 && (
                <p className="mt-1.5 text-xs text-neutral-500">
                  Premier mois :{" "}
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
                    {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(prorataTotal)}
                  </span>
                  {modeProrata === "calcule" && new Date(dateEntree).getUTCDate() === 1 && " (entrée le 1er → loyer plein)"}
                </p>
              )}
            </div>

            {/* Dépôt */}
            <div>
              <label className={lbl}>Dépôt de garantie (€)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={depotGarantie}
                onChange={(e) => { setDepotGarantie(e.target.value); setDepotAutoCalcule(false); }}
                className={`${cls} max-w-xs`}
                placeholder="Pré-rempli = 1 mois de loyer"
              />
            </div>

            {/* Accès */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={lbl}>Code d&apos;accès (optionnel)</label>
                <input
                  value={codeAcces}
                  onChange={(e) => setCodeAcces(e.target.value)}
                  className={cls}
                  placeholder="ex. 1234#"
                />
              </div>
              <div>
                <label className={lbl}>Badge / télécommande (optionnel)</label>
                <input
                  value={numeroBadge}
                  onChange={(e) => setNumeroBadge(e.target.value)}
                  className={cls}
                  placeholder="ex. B042"
                />
              </div>
            </div>

            {/* Toggle renouvellement */}
            <div className="flex items-center justify-between rounded-lg border border-neutral-200 p-4 dark:border-neutral-700">
              <div>
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">Renouvellement automatique</p>
                <p className="text-xs text-neutral-500">Le bail se renouvelle tacitement chaque année</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={renouvellementAuto}
                onClick={() => setRenouvellementAuto((v) => !v)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                  renouvellementAuto ? "bg-neutral-900 dark:bg-neutral-100" : "bg-neutral-300 dark:bg-neutral-600"
                }`}
              >
                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform dark:bg-neutral-900 ${renouvellementAuto ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>
          </div>
        )}

        {/* ── Étape 3 ── */}
        {etape === 2 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">Récapitulatif</h2>

            <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-4 text-sm dark:border-neutral-800 dark:bg-neutral-950">
              <p className="mb-2 font-semibold text-neutral-700 dark:text-neutral-300">Locataire</p>
              <p className="text-neutral-500">
                {modeLocataire === "existant" && locataireSelectionne
                  ? `${locataireSelectionne.prenom} ${locataireSelectionne.nom}`
                  : `${nouveau.prenom} ${nouveau.nom}`}
                {(modeLocataire === "nouveau" ? nouveau.email : locataireSelectionne?.email) && (
                  <span className="ml-2 text-neutral-400">
                    {modeLocataire === "nouveau" ? nouveau.email : locataireSelectionne?.email}
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-4 text-sm dark:border-neutral-800 dark:bg-neutral-950">
              <p className="mb-2 font-semibold text-neutral-700 dark:text-neutral-300">Lots ({lots.length})</p>
              <ul className="space-y-1 text-neutral-500">
                {lots.map((lot) => (
                  <li key={lot.boxId}>
                    {lot.bienNom} · Box {lot.boxNumero} ·{" "}
                    <span className="font-medium">{Number(lot.loyer).toFixed(2)} €/mois</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-4 text-sm dark:border-neutral-800 dark:bg-neutral-950">
              <p className="mb-2 font-semibold text-neutral-700 dark:text-neutral-300">Conditions</p>
              <ul className="space-y-1 text-neutral-500">
                <li><span className="font-medium">Entrée :</span> {dateEntree}</li>
                <li>
                  <span className="font-medium">Premier mois :</span>{" "}
                  {modeProrata === "offert" ? "Offert (0 €)" : modeProrata === "mois_complet" ? "Loyer plein" : (
                    `${new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(prorataTotal)}`
                  )}
                </li>
                <li>
                  <span className="font-medium">Dépôt de garantie :</span>{" "}
                  {Number(depotGarantie).toFixed(2)} €
                </li>
                {codeAcces && <li><span className="font-medium">Code d&apos;accès :</span> {codeAcces}</li>}
                {numeroBadge && <li><span className="font-medium">Badge :</span> {numeroBadge}</li>}
              </ul>
            </div>

            {/* Automatisations */}
            <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
              <p className="mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Automatisations</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "relanceActive", label: "Relances", val: relanceActive, set: setRelanceActive },
                  { key: "avisLoyerAuto", label: "Avis de loyer", val: avisLoyerAuto, set: setAvisLoyerAuto },
                  { key: "quittanceAuto", label: "Quittances", val: quittanceAuto, set: setQuittanceAuto },
                ].map(({ key, label, val, set }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => set((v) => !v)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      val
                        ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300"
                        : "border-neutral-200 text-neutral-400 dark:border-neutral-700"
                    }`}
                  >
                    {val ? "✓" : "○"} {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Email bienvenue */}
            <div className="flex items-center gap-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-700">
              <input
                type="checkbox"
                id="envoyerEmail"
                checked={envoyerEmail}
                onChange={(e) => setEnvoyerEmail(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
              />
              <label htmlFor="envoyerEmail" className="cursor-pointer text-sm text-neutral-700 dark:text-neutral-300">
                Envoyer un email de bienvenue avec le contrat PDF au locataire
                <span className="ml-1 text-xs text-neutral-400">(optionnel — non bloquant)</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {erreur && (
        <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
          {erreur}
        </p>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={precedent}
          className={`rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800 ${
            etape === 0 ? "invisible" : ""
          }`}
        >
          ← Précédent
        </button>

        {etape < ETAPES.length - 1 ? (
          <button
            type="button"
            onClick={suivant}
            className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-dk"
          >
            Suivant →
          </button>
        ) : (
          <button
            type="button"
            onClick={soumettre}
            disabled={isPending}
            className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-dk disabled:opacity-50"
          >
            {isPending ? "Création en cours…" : "Créer le bail →"}
          </button>
        )}
      </div>
    </div>
  );
}
