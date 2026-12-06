-- =============================================================================
-- Script de migration production — à exécuter UNE SEULE FOIS
-- dans l'éditeur SQL de Supabase / Neon / votre dashboard PostgreSQL
--
-- Contient les migrations ajoutées depuis le dernier déploiement stable :
--   20261129000000  fix_box_numero_unique_per_bien
--   20261129000001  add_performance_indexes
--   20261129000002  depot_garantie_lifecycle
--   20261129000003  relance_niveau
--   20261206000001  remove_one_active_per_locataire  ← REQUIS pour multi-boxs
--
-- Ces commandes sont idempotentes (IF NOT EXISTS / IF EXISTS) sauf ADD COLUMN.
-- Si certaines migrations ont déjà été appliquées partiellement,
-- commentez les lignes concernées avant d'exécuter.
-- =============================================================================

BEGIN;

-- ── 20261129000000 : Box.numero devient unique par (bien_id, numero) ──────────
DROP INDEX IF EXISTS "boxes_numero_key";
ALTER TABLE "boxes" DROP CONSTRAINT IF EXISTS "boxes_numero_key";
CREATE UNIQUE INDEX IF NOT EXISTS "boxes_bien_id_numero_key" ON "boxes"("bien_id", "numero");

-- ── 20261129000001 : Index de performance ────────────────────────────────────
CREATE INDEX IF NOT EXISTS "paiements_mois_annee_idx"              ON "paiements"("mois", "annee");
CREATE INDEX IF NOT EXISTS "locations_statut_idx"                  ON "locations"("statut");
CREATE UNIQUE INDEX IF NOT EXISTS "locations_box_id_actif_unique"  ON "locations"("box_id") WHERE statut = 'actif';
CREATE INDEX IF NOT EXISTS "rappels_traitee_date_idx"              ON "rappels"("traitee", "date_rappel");
CREATE INDEX IF NOT EXISTS "boxes_statut_idx"                      ON "boxes"("statut");
CREATE INDEX IF NOT EXISTS "locataires_statut_idx"                 ON "locataires"("statut");
CREATE INDEX IF NOT EXISTS "transactions_non_identifiees_utilisateur_id_idx"
  ON "transactions_non_identifiees"("utilisateur_id");

-- ── 20261129000002 : Dépôt de garantie — cycle de vie ────────────────────────
ALTER TABLE "locations"
  ADD COLUMN IF NOT EXISTS "depot_garantie_verse"             BOOLEAN      NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "depot_garantie_verse_date"        DATE,
  ADD COLUMN IF NOT EXISTS "depot_garantie_restitue"          BOOLEAN      NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "depot_garantie_restitue_date"     DATE,
  ADD COLUMN IF NOT EXISTS "depot_garantie_restitue_montant"  DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "depot_garantie_retenu_montant"    DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "depot_garantie_retenu_motif"      TEXT;

-- ── 20261129000003 : Niveau d'escalade sur les relances ──────────────────────
ALTER TABLE "relances"
  ADD COLUMN IF NOT EXISTS "niveau" INTEGER NOT NULL DEFAULT 1;

-- ── 20261206000001 : Suppression de la contrainte 1 location active / locataire ─
-- Permet à un locataire de louer plusieurs boxs simultanément.
-- L'unicité box ↔ locataire reste garantie par locations_box_id_actif_unique.
DROP INDEX IF EXISTS "locations_one_active_per_locataire";

-- ── Enregistrement dans la table Prisma _prisma_migrations ───────────────────
-- (optionnel mais recommandé pour que prisma migrate status soit cohérent)
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count)
VALUES
  (gen_random_uuid(), 'manual', NOW(), '20261129000000_fix_box_numero_unique_per_bien',   NULL, NULL, NOW(), 1),
  (gen_random_uuid(), 'manual', NOW(), '20261129000001_add_performance_indexes',           NULL, NULL, NOW(), 1),
  (gen_random_uuid(), 'manual', NOW(), '20261129000002_depot_garantie_lifecycle',          NULL, NULL, NOW(), 1),
  (gen_random_uuid(), 'manual', NOW(), '20261129000003_relance_niveau',                    NULL, NULL, NOW(), 1),
  (gen_random_uuid(), 'manual', NOW(), '20261206000001_remove_one_active_per_locataire',   NULL, NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;

COMMIT;
