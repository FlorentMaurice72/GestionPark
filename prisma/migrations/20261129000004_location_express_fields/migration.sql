-- Entrée Express : champs optionnels pour le prorata, les accès et le regroupement multi-lots

ALTER TABLE "locations"
  ADD COLUMN "prorata_premier_mois"  DECIMAL(10,2),
  ADD COLUMN "code_acces"            TEXT,
  ADD COLUMN "numero_badge"          TEXT,
  ADD COLUMN "groupe_bail_id"        TEXT;

CREATE INDEX IF NOT EXISTS "locations_groupe_bail_id_idx" ON "locations"("groupe_bail_id");
