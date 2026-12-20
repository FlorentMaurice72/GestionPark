-- Crée les tables Open Banking si elles n'existent pas déjà.
-- IF NOT EXISTS : protection pour les environnements qui auraient reçu
-- ces tables via `prisma db push` avant que cette migration soit formalisée.

CREATE TABLE IF NOT EXISTS "bank_connections" (
    "id" SERIAL NOT NULL,
    "admin_id" INTEGER NOT NULL,
    "institution_id" TEXT NOT NULL,
    "institution_name" TEXT NOT NULL,
    "institution_logo" TEXT,
    "requisition_id" TEXT NOT NULL,
    "account_ids" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "statut" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_sync_at" TIMESTAMP(3),

    CONSTRAINT "bank_connections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "bank_transactions" (
    "id" SERIAL NOT NULL,
    "connection_id" INTEGER NOT NULL,
    "admin_id" INTEGER NOT NULL,
    "external_id" TEXT NOT NULL,
    "montant" DECIMAL(10,2) NOT NULL,
    "date" DATE NOT NULL,
    "libelle" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'non_rapproche',
    "location_id" INTEGER,
    "mois" INTEGER,
    "annee" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bank_transactions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "bank_connections_requisition_id_key"
    ON "bank_connections"("requisition_id");

CREATE UNIQUE INDEX IF NOT EXISTS "bank_transactions_connection_id_external_id_key"
    ON "bank_transactions"("connection_id", "external_id");

ALTER TABLE "bank_connections"
    DROP CONSTRAINT IF EXISTS "bank_connections_admin_id_fkey";
ALTER TABLE "bank_connections"
    ADD CONSTRAINT "bank_connections_admin_id_fkey"
    FOREIGN KEY ("admin_id") REFERENCES "admins"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bank_transactions"
    DROP CONSTRAINT IF EXISTS "bank_transactions_connection_id_fkey";
ALTER TABLE "bank_transactions"
    ADD CONSTRAINT "bank_transactions_connection_id_fkey"
    FOREIGN KEY ("connection_id") REFERENCES "bank_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bank_transactions"
    DROP CONSTRAINT IF EXISTS "bank_transactions_admin_id_fkey";
ALTER TABLE "bank_transactions"
    ADD CONSTRAINT "bank_transactions_admin_id_fkey"
    FOREIGN KEY ("admin_id") REFERENCES "admins"("id") ON DELETE CASCADE ON UPDATE CASCADE;
