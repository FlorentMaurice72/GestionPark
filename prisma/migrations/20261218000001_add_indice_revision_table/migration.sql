-- CreateTable
CREATE TABLE "indices_revision" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "annee" INTEGER NOT NULL,
    "trimestre" INTEGER NOT NULL,
    "valeur" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "indices_revision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "indices_revision_type_annee_trimestre_key" ON "indices_revision"("type", "annee", "trimestre");

-- CreateIndex
CREATE INDEX "indices_revision_type_annee_trimestre_idx" ON "indices_revision"("type", "annee", "trimestre");
