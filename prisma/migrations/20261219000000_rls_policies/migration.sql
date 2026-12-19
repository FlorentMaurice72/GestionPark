-- RLS (Row Level Security) — défense en profondeur multi-tenant
--
-- Toutes les tables tenant-scoped reçoivent une policy "tenant_isolation".
-- Le contournement se fait via le paramètre de session "app.current_user_id" :
--   - vide ('')  → accès total (migrations, webhooks Stripe, seed, reset démo)
--   - valeur int → accès restreint aux lignes de cet utilisateur uniquement
--
-- FORCE ROW LEVEL SECURITY s'applique même au superuser postgres (connexion
-- Prisma par défaut). Sans FORCE, le superuser bypasserait les policies.
--
-- Utiliser prismaWithRLS(userId) depuis src/lib/prisma-rls.ts pour les
-- opérations qui doivent être soumises aux policies.

-- ============================================================
-- Tables avec userId direct (utilisateur_id)
-- ============================================================

ALTER TABLE "biens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "biens" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "biens"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE utilisateur_id = current_setting('app.current_user_id', true)::integer
    END
  );

ALTER TABLE "locataires" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "locataires" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "locataires"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE utilisateur_id = current_setting('app.current_user_id', true)::integer
    END
  );

ALTER TABLE "transactions_non_identifiees" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "transactions_non_identifiees" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "transactions_non_identifiees"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE utilisateur_id = current_setting('app.current_user_id', true)::integer
    END
  );

ALTER TABLE "import_presets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "import_presets" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "import_presets"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE utilisateur_id = current_setting('app.current_user_id', true)::integer
    END
  );

-- ============================================================
-- Tables avec admin_id direct
-- ============================================================

ALTER TABLE "rappels" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "rappels" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "rappels"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE admin_id = current_setting('app.current_user_id', true)::integer
    END
  );

ALTER TABLE "bank_connections" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bank_connections" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "bank_connections"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE admin_id = current_setting('app.current_user_id', true)::integer
    END
  );

ALTER TABLE "bank_transactions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bank_transactions" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "bank_transactions"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE admin_id = current_setting('app.current_user_id', true)::integer
    END
  );

-- ============================================================
-- Tables sans userId direct — chaîne via biens
-- ============================================================

ALTER TABLE "boxes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "boxes" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "boxes"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE EXISTS (
        SELECT 1 FROM biens
        WHERE biens.id = boxes.bien_id
          AND biens.utilisateur_id = current_setting('app.current_user_id', true)::integer
      )
    END
  );

ALTER TABLE "documents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "documents" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "documents"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE EXISTS (
        SELECT 1 FROM biens
        WHERE biens.id = documents.bien_id
          AND biens.utilisateur_id = current_setting('app.current_user_id', true)::integer
      )
    END
  );

-- ============================================================
-- Tables sans userId direct — chaîne via boxes → biens
-- ============================================================

ALTER TABLE "locations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "locations" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "locations"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE EXISTS (
        SELECT 1 FROM boxes b
        JOIN biens bi ON bi.id = b.bien_id
        WHERE b.id = locations.box_id
          AND bi.utilisateur_id = current_setting('app.current_user_id', true)::integer
      )
    END
  );

-- ============================================================
-- Tables sans userId direct — chaîne via locations → boxes → biens
-- ============================================================

ALTER TABLE "paiements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "paiements" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "paiements"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE EXISTS (
        SELECT 1 FROM locations l
        JOIN boxes b ON b.id = l.box_id
        JOIN biens bi ON bi.id = b.bien_id
        WHERE l.id = paiements.location_id
          AND bi.utilisateur_id = current_setting('app.current_user_id', true)::integer
      )
    END
  );

ALTER TABLE "relances" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "relances" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "relances"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE EXISTS (
        SELECT 1 FROM locations l
        JOIN boxes b ON b.id = l.box_id
        JOIN biens bi ON bi.id = b.bien_id
        WHERE l.id = relances.location_id
          AND bi.utilisateur_id = current_setting('app.current_user_id', true)::integer
      )
    END
  );

ALTER TABLE "etats_des_lieux" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "etats_des_lieux" FORCE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON "etats_des_lieux"
  USING (
    CASE
      WHEN current_setting('app.current_user_id', true) = '' THEN true
      ELSE EXISTS (
        SELECT 1 FROM locations l
        JOIN boxes b ON b.id = l.box_id
        JOIN biens bi ON bi.id = b.bien_id
        WHERE l.id = etats_des_lieux.location_id
          AND bi.utilisateur_id = current_setting('app.current_user_id', true)::integer
      )
    END
  );

-- ============================================================
-- Tables exclues du RLS (système / données partagées)
--   - admins              : table d'authentification (accès login pré-userId)
--   - tentatives_connexion : rate-limiting (pas de tenant)
--   - indices_revision    : données INSEE partagées (pas de userId)
-- ============================================================
