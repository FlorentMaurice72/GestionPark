-- Migration: ajout du niveau d'escalade sur les relances (1=J+5, 2=J+15, 3=J+30)
ALTER TABLE "relances" ADD COLUMN "niveau" INTEGER NOT NULL DEFAULT 1;
