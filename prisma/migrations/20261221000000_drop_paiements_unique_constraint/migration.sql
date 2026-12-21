-- Suppression de la contrainte unique (location_id, mois, annee, source) sur paiements.
-- Cette contrainte bloquait l'import de plusieurs virements CSV pour le même
-- locataire dans le même mois (ex: virement partiel + solde).
-- Elle n'était pas définie dans le schéma Prisma ; ajoutée ici pour cohérence.
DO $$
DECLARE
  idx_name text;
  con_name text;
BEGIN
  SELECT indexname INTO idx_name
  FROM pg_indexes
  WHERE tablename = 'paiements'
  AND indexdef ILIKE '%location_id%mois%annee%source%';
  IF idx_name IS NOT NULL THEN
    EXECUTE 'DROP INDEX IF EXISTS ' || quote_ident(idx_name);
  END IF;

  SELECT conname INTO con_name
  FROM pg_constraint
  WHERE conrelid = 'paiements'::regclass
  AND contype = 'u';
  IF con_name IS NOT NULL THEN
    EXECUTE 'ALTER TABLE paiements DROP CONSTRAINT IF EXISTS ' || quote_ident(con_name);
  END IF;
END $$;
