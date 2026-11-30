-- Migration P1 : contraintes d'intégrité
-- Appliquée manuellement via Supabase SQL Editor (prisma migrate deploy non disponible en prod).

-- Étape 1 : purger les doublons import_csv existants avant de poser la contrainte unique.
--   Des ré-imports CSV successifs avaient créé plusieurs lignes (location_id, mois, annee, source=import_csv).
--   On conserve uniquement le paiement le plus récent (id MAX) par groupe.
DELETE FROM "paiements"
WHERE id NOT IN (
  SELECT MAX(id)
  FROM "paiements"
  GROUP BY "location_id", "mois", "annee", "source"
);

-- Étape 2 : unicité (locationId, mois, annee, source) sur Paiement.
--   Empêche deux paiements de même source pour le même mois/location en cas de race condition.
--   "manuel" et "import_csv"/"banque" restent séparés : un paiement manuel + un paiement bancaire
--   pour le même mois sont toujours possibles intentionnellement.
CREATE UNIQUE INDEX IF NOT EXISTS "paiements_location_mois_annee_source_key"
  ON "paiements" ("location_id", "mois", "annee", "source");

-- Étape 3 : index unique partiel — une seule location active par box.
--   Prisma ne supporte pas les partial unique index nativement,
--   donc défini en SQL brut (PostgreSQL / Supabase).
CREATE UNIQUE INDEX IF NOT EXISTS "locations_box_actif_unique"
  ON "locations" ("box_id")
  WHERE "statut" = 'actif';
