-- Supprime la contrainte qui limitait un locataire à une seule location active.
-- Désormais un locataire peut louer plusieurs boxs simultanément.
-- L'unicité box ↔ locataire est déjà garantie par locations_box_id_actif_unique.
DROP INDEX IF EXISTS "locations_one_active_per_locataire";
