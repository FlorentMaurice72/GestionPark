-- Dépôt de garantie : cycle de vie versement → restitution
-- Toutes les locations existantes héritent des défauts (non versé).

ALTER TABLE "locations"
  ADD COLUMN "depot_garantie_verse"             BOOLEAN     NOT NULL DEFAULT false,
  ADD COLUMN "depot_garantie_verse_date"        DATE,
  ADD COLUMN "depot_garantie_restitue"          BOOLEAN     NOT NULL DEFAULT false,
  ADD COLUMN "depot_garantie_restitue_date"     DATE,
  ADD COLUMN "depot_garantie_restitue_montant"  DECIMAL(10,2),
  ADD COLUMN "depot_garantie_retenu_montant"    DECIMAL(10,2),
  ADD COLUMN "depot_garantie_retenu_motif"      TEXT;
