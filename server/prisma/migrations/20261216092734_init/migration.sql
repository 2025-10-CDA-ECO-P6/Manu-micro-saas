-- CreateEnum
CREATE TYPE "Role" AS ENUM ('RIDER', 'ADMIN');

-- CreateEnum
CREATE TYPE "StatutCompte" AS ENUM ('ACTIF', 'SUSPENDU');

-- CreateEnum
CREATE TYPE "StyleRide" AS ENUM ('SPORTIF', 'PEINARD', 'COL', 'TOURING');

-- CreateEnum
CREATE TYPE "Horizon" AS ENUM ('MAINTENANT', 'AUJOURD_HUI', 'PLANIFIE');

-- CreateEnum
CREATE TYPE "ModeInscription" AS ENUM ('AUTOMATIQUE', 'MANUEL');

-- CreateEnum
CREATE TYPE "StatutSortie" AS ENUM ('PLANIFIEE', 'IMMINENTE', 'EN_COURS', 'TERMINEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "PhotoSource" AS ENUM ('UNSPLASH', 'CUSTOM');

-- CreateEnum
CREATE TYPE "StatutParticipation" AS ENUM ('CONFIRME', 'EN_ATTENTE', 'REFUSE', 'ANNULE');

-- CreateEnum
CREATE TYPE "TypeMessage" AS ENUM ('TEXTE', 'SYSTEME');

-- CreateEnum
CREATE TYPE "StatutRider" AS ENUM ('DISPONIBLE', 'EN_BALADE', 'PROPOSE_SORTIE');

-- CreateEnum
CREATE TYPE "TypeNotification" AS ENUM ('INSCRIPTION_ACCEPTEE', 'INSCRIPTION_REFUSEE', 'PLACE_LIBEREE', 'SORTIE_ANNULEE', 'NOUVEAU_MESSAGE');

-- CreateTable
CREATE TABLE "utilisateur" (
    "id" UUID NOT NULL,
    "prenom" VARCHAR(50) NOT NULL,
    "nom" VARCHAR(50) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "mot_de_passe" VARCHAR(255) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'RIDER',
    "statut" "StatutCompte" NOT NULL DEFAULT 'ACTIF',
    "avatar" VARCHAR(255),
    "telephone" VARCHAR(20),
    "style_ride" "StyleRide",
    "moto" VARCHAR(150),
    "majeur_confirme_at" TIMESTAMP(3) NOT NULL,
    "cgu_acceptees_at" TIMESTAMP(3) NOT NULL,
    "derniere_connexion_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sortie" (
    "id" UUID NOT NULL,
    "titre" VARCHAR(150) NOT NULL,
    "horizon" "Horizon" NOT NULL,
    "style" "StyleRide" NOT NULL,
    "lieu_depart" VARCHAR(200) NOT NULL,
    "lat_depart" DECIMAL(10,7) NOT NULL,
    "lng_depart" DECIMAL(10,7) NOT NULL,
    "places_max" INTEGER NOT NULL,
    "mode_inscription" "ModeInscription" NOT NULL,
    "statut" "StatutSortie" NOT NULL DEFAULT 'PLANIFIEE',
    "date_depart" TIMESTAMP(3) NOT NULL,
    "expire_at" TIMESTAMP(3),
    "photo_url" VARCHAR(500),
    "photo_source" "PhotoSource",
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "id_organisateur" UUID,

    CONSTRAINT "sortie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participation" (
    "id" UUID NOT NULL,
    "statut" "StatutParticipation" NOT NULL,
    "ordre_attente" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "id_user" UUID NOT NULL,
    "id_sortie" UUID NOT NULL,

    CONSTRAINT "participation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "message" (
    "id" UUID NOT NULL,
    "contenu" TEXT NOT NULL,
    "type" "TypeMessage" NOT NULL DEFAULT 'TEXTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_user" UUID,
    "id_sortie" UUID NOT NULL,

    CONSTRAINT "message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "localisation" (
    "id" UUID NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT false,
    "statut_rider" "StatutRider" NOT NULL DEFAULT 'DISPONIBLE',
    "consentement_at" TIMESTAMP(3),
    "consentement_version" VARCHAR(20),
    "consentement_retire_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,
    "id_user" UUID NOT NULL,

    CONSTRAINT "localisation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "etape" (
    "id" UUID NOT NULL,
    "label" VARCHAR(150) NOT NULL,
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "ordre" INTEGER NOT NULL,
    "id_sortie" UUID NOT NULL,

    CONSTRAINT "etape_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification" (
    "id" UUID NOT NULL,
    "type" "TypeNotification" NOT NULL,
    "contenu" VARCHAR(255) NOT NULL,
    "lu" BOOLEAN NOT NULL DEFAULT false,
    "lien" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_user" UUID NOT NULL,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_token" (
    "id" UUID NOT NULL,
    "token_hash" VARCHAR(64) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_user" UUID NOT NULL,

    CONSTRAINT "refresh_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_token" (
    "id" UUID NOT NULL,
    "token_hash" VARCHAR(64) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_user" UUID NOT NULL,

    CONSTRAINT "password_reset_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "push_token" (
    "id" UUID NOT NULL,
    "expo_push_token" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_user" UUID NOT NULL,

    CONSTRAINT "push_token_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE INDEX "utilisateur_derniere_connexion_at_idx" ON "utilisateur"("derniere_connexion_at");

-- CreateIndex
CREATE INDEX "sortie_statut_horizon_idx" ON "sortie"("statut", "horizon");

-- CreateIndex
CREATE INDEX "sortie_date_depart_idx" ON "sortie"("date_depart");

-- CreateIndex
CREATE INDEX "sortie_id_organisateur_idx" ON "sortie"("id_organisateur");

-- CreateIndex
CREATE INDEX "participation_id_sortie_statut_idx" ON "participation"("id_sortie", "statut");

-- CreateIndex
CREATE UNIQUE INDEX "participation_id_user_id_sortie_key" ON "participation"("id_user", "id_sortie");

-- CreateIndex
CREATE INDEX "message_id_sortie_created_at_idx" ON "message"("id_sortie", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "localisation_id_user_key" ON "localisation"("id_user");

-- CreateIndex
CREATE UNIQUE INDEX "etape_id_sortie_ordre_key" ON "etape"("id_sortie", "ordre");

-- CreateIndex
CREATE INDEX "notification_id_user_lu_idx" ON "notification"("id_user", "lu");

-- CreateIndex
CREATE INDEX "notification_created_at_idx" ON "notification"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_token_token_hash_key" ON "refresh_token"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_token_id_user_idx" ON "refresh_token"("id_user");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_token_token_hash_key" ON "password_reset_token"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_token_id_user_idx" ON "password_reset_token"("id_user");

-- CreateIndex
CREATE UNIQUE INDEX "push_token_expo_push_token_key" ON "push_token"("expo_push_token");

-- CreateIndex
CREATE INDEX "push_token_id_user_idx" ON "push_token"("id_user");

-- AddForeignKey
ALTER TABLE "sortie" ADD CONSTRAINT "sortie_id_organisateur_fkey" FOREIGN KEY ("id_organisateur") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participation" ADD CONSTRAINT "participation_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participation" ADD CONSTRAINT "participation_id_sortie_fkey" FOREIGN KEY ("id_sortie") REFERENCES "sortie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message" ADD CONSTRAINT "message_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message" ADD CONSTRAINT "message_id_sortie_fkey" FOREIGN KEY ("id_sortie") REFERENCES "sortie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "localisation" ADD CONSTRAINT "localisation_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "etape" ADD CONSTRAINT "etape_id_sortie_fkey" FOREIGN KEY ("id_sortie") REFERENCES "sortie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_token" ADD CONSTRAINT "refresh_token_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_token" ADD CONSTRAINT "password_reset_token_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_token" ADD CONSTRAINT "push_token_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Ajouté à la main (Prisma ne sait pas déclarer de CHECK) : une sortie accueille entre 2 et 50 riders.
ALTER TABLE "sortie" ADD CONSTRAINT "sortie_places_max_check" CHECK ("places_max" BETWEEN 2 AND 50);

-- L'ordre d'attente n'existe que pour une participation EN_ATTENTE et commence à 1.
ALTER TABLE "participation" ADD CONSTRAINT "participation_ordre_attente_check"
  CHECK (("statut" = 'EN_ATTENTE' AND "ordre_attente" >= 1) OR ("statut" <> 'EN_ATTENTE' AND "ordre_attente" IS NULL));
