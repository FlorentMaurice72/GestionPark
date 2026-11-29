-- Migration P1 : contraintes d'intégrité
-- 1. Unicité (locationId, mois, annee, source) sur Paiement
--    Empêche deux paiements de même source pour le même mois/location en cas de race condition.
--    La source "manuel" et "banque" restent séparées (un paiement manuel + un paiement bancaire
--    pour le même mois restent possibles intentionnellement).
CREATE UNIQUE INDEX IF NOT EXISTS "paiements_location_mois_annee_source_key"
  ON "paiements" ("location_id", "mois", "annee", "source");

-- 2. Index unique partiel : une seule location active par box.
--    Prisma ne supporte pas les partial unique index nativement,
--    donc on le crée en SQL brut (Supabase / PostgreSQL).
CREATE UNIQUE INDEX IF NOT EXISTS "locations_box_actif_unique"
  ON "locations" ("box_id")
  WHERE "statut" = 'actif';
