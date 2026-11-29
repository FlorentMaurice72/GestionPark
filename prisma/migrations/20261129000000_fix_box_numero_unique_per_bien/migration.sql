-- Migration : Box.numero devient unique par bien (et non globalement)
-- Remplace l'ancien index global par un index composite (bienId, numero).

DROP INDEX IF EXISTS "boxes_numero_key";

ALTER TABLE "boxes" DROP CONSTRAINT IF EXISTS "boxes_numero_key";

CREATE UNIQUE INDEX "boxes_bien_id_numero_key" ON "boxes"("bien_id", "numero");
