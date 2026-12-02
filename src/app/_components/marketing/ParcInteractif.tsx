"use client";

import { useState } from "react";

type BoxStatus = "loué" | "libre" | "réservé" | "indisponible";

interface BoxData {
  id: string;
  surface: number;
  loyer: number;
  status: BoxStatus;
  locataire?: string;
  depuis?: string;
}

const BOXES: BoxData[] = [
  { id: "A-01", surface: 12, loyer: 95,  status: "loué",         locataire: "M. Dupont",  depuis: "mars 2025" },
  { id: "A-02", surface: 8,  loyer: 72,  status: "loué",         locataire: "Mme Leroy",  depuis: "juin 2025" },
  { id: "A-03", surface: 15, loyer: 120, status: "libre" },
  { id: "A-04", surface: 10, loyer: 85,  status: "réservé" },
  { id: "A-05", surface: 12, loyer: 95,  status: "loué",         locataire: "M. Martin",  depuis: "jan. 2026" },
  { id: "A-06", surface: 20, loyer: 155, status: "loué",         locataire: "SCI Etoile", depuis: "avr. 2024" },
  { id: "B-01", surface: 8,  loyer: 72,  status: "libre" },
  { id: "B-02", surface: 10, loyer: 85,  status: "loué",         locataire: "M. Petit",   depuis: "oct. 2025" },
  { id: "B-03", surface: 25, loyer: 190, status: "indisponible" },
  { id: "B-04", surface: 12, loyer: 95,  status: "loué",         locataire: "Mme Simon",  depuis: "fév. 2026" },
  { id: "B-05", surface: 8,  loyer: 72,  status: "libre" },
  { id: "B-06", surface: 15, loyer: 120, status: "loué",         locataire: "M. Bernard", depuis: "juil. 2025" },
];

const STATUS_STYLES: Record<BoxStatus, { bg: string; text: string; border: string; badge: string; badgeText: string }> = {
  "loué":          { bg: "bg-emerald-50",  text: "text-emerald-800", border: "border-emerald-200", badge: "bg-emerald-100", badgeText: "text-emerald-700" },
  "libre":         { bg: "bg-blue-50",     text: "text-blue-800",    border: "border-blue-200",    badge: "bg-blue-100",    badgeText: "text-blue-700" },
  "réservé":       { bg: "bg-amber-50",    text: "text-amber-800",   border: "border-amber-200",   badge: "bg-amber-100",   badgeText: "text-amber-700" },
  "indisponible":  { bg: "bg-slate-100",   text: "text-slate-500",   border: "border-slate-200",   badge: "bg-slate-200",   badgeText: "text-slate-600" },
};

const STATUS_LABELS: Record<BoxStatus, string> = {
  "loué": "Loué", "libre": "Libre", "réservé": "Réservé", "indisponible": "Indisponible",
};

export function ParcInteractif() {
  const [selected, setSelected] = useState<string | null>("A-01");
  const selectedBox = BOXES.find((b) => b.id === selected);

  const loués = BOXES.filter((b) => b.status === "loué").length;
  const libres = BOXES.filter((b) => b.status === "libre").length;
  const revenuMensuel = BOXES.filter((b) => b.status === "loué").reduce((s, b) => s + b.loyer, 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
        <div className="h-3 w-3 rounded-full bg-red-400" />
        <div className="h-3 w-3 rounded-full bg-amber-400" />
        <div className="h-3 w-3 rounded-full bg-emerald-400" />
        <span className="ml-3 text-sm font-medium text-slate-500">Entrepôt Roissy A — Plan interactif</span>
      </div>

      {/* Stats strip */}
      <div className="flex items-center gap-6 border-b border-slate-100 px-5 py-3">
        <div className="text-sm"><span className="font-semibold text-slate-900">{BOXES.length}</span><span className="ml-1 text-slate-500">boxs</span></div>
        <div className="text-sm"><span className="font-semibold text-emerald-600">{loués}</span><span className="ml-1 text-slate-500">loués</span></div>
        <div className="text-sm"><span className="font-semibold text-blue-600">{libres}</span><span className="ml-1 text-slate-500">libres</span></div>
        <div className="ml-auto text-sm"><span className="font-semibold text-slate-900">{revenuMensuel.toLocaleString("fr-FR")} €</span><span className="ml-1 text-slate-500">/mois encaissés</span></div>
      </div>

      <div className="flex flex-col sm:flex-row">
        {/* Grid */}
        <div className="flex-1 p-5">
          {/* Legend */}
          <div className="mb-4 flex flex-wrap gap-3">
            {(["loué", "libre", "réservé", "indisponible"] as BoxStatus[]).map((s) => (
              <span key={s} className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className={`h-3 w-3 rounded-sm border ${STATUS_STYLES[s].bg} ${STATUS_STYLES[s].border}`} />
                {STATUS_LABELS[s]}
              </span>
            ))}
          </div>

          {/* Box grid */}
          <div className="grid grid-cols-6 gap-2">
            {BOXES.map((box) => {
              const st = STATUS_STYLES[box.status];
              const isSelected = selected === box.id;
              return (
                <button
                  key={box.id}
                  onClick={() => setSelected(box.id)}
                  className={`flex flex-col items-center justify-center rounded-lg border p-2 text-center transition-all ${st.bg} ${st.border} ${
                    isSelected ? "ring-2 ring-offset-1 ring-[#0097A7] scale-105 shadow-md" : "hover:scale-105 hover:shadow-sm"
                  }`}
                >
                  <span className={`text-[11px] font-bold ${st.text}`}>{box.id}</span>
                  <span className={`text-[9px] mt-0.5 ${st.text} opacity-70`}>{box.surface} m²</span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Cliquez sur un box pour voir sa fiche
          </p>
        </div>

        {/* Detail panel */}
        <div className="w-full sm:w-72 border-t sm:border-t-0 sm:border-l border-slate-100 bg-slate-50 p-5">
          {selectedBox ? (
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Box</p>
                  <h3 className="text-xl font-display font-bold text-slate-900">{selectedBox.id}</h3>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[selectedBox.status].badge} ${STATUS_STYLES[selectedBox.status].badgeText}`}>
                  {STATUS_LABELS[selectedBox.status]}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Surface</span>
                  <span className="font-semibold text-slate-900">{selectedBox.surface} m²</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Loyer</span>
                  <span className="font-semibold text-slate-900">{selectedBox.loyer} €/mois</span>
                </div>
                {selectedBox.locataire && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Locataire</span>
                      <span className="font-semibold text-slate-900">{selectedBox.locataire}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Depuis</span>
                      <span className="font-semibold text-slate-900">{selectedBox.depuis}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-5">
                {selectedBox.status === "libre" ? (
                  <button
                    className="w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors bg-canard"
                  >
                    Créer un bail →
                  </button>
                ) : selectedBox.status === "loué" ? (
                  <button
                    className="w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors bg-brand"
                  >
                    Voir le bail →
                  </button>
                ) : (
                  <button
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-600"
                    disabled
                  >
                    {selectedBox.status === "réservé" ? "Réservation en cours" : "Non disponible"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Sélectionnez un box
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
