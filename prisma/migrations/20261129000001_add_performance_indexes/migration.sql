-- Index de performance et contrainte d'intégrité multi-tenant

-- Paiements : filtrages fréquents par mois/année dans les CRON et les pages finances
CREATE INDEX IF NOT EXISTS "paiements_mois_annee_idx" ON "paiements"("mois", "annee");

-- Locations : filtrage par statut (actif/terminé) dans la majorité des requêtes
CREATE INDEX IF NOT EXISTS "locations_statut_idx" ON "locations"("statut");

-- Contrainte d'intégrité : un seul emplacement actif par box à la fois
CREATE UNIQUE INDEX IF NOT EXISTS "locations_box_id_actif_unique"
  ON "locations"("box_id")
  WHERE statut = 'actif';

-- Rappels : tri et filtrage par date + statut traité dans getAlertesData
CREATE INDEX IF NOT EXISTS "rappels_traitee_date_idx" ON "rappels"("traitee", "date_rappel");

-- Boxs : filtrage par statut dans les listes
CREATE INDEX IF NOT EXISTS "boxes_statut_idx" ON "boxes"("statut");

-- Locataires : filtrage par statut dans les listes
CREATE INDEX IF NOT EXISTS "locataires_statut_idx" ON "locataires"("statut");

-- Transactions non identifiées : isolation multi-tenant (utilisateur_id)
CREATE INDEX IF NOT EXISTS "transactions_non_identifiees_utilisateur_id_idx"
  ON "transactions_non_identifiees"("utilisateur_id");
