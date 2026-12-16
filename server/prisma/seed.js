/**
 * Données de développement : 1 admin, 3 riders (personas), 3 sorties (une par horizon),
 * participations dans plusieurs statuts, étapes, messages et notifications.
 * Idempotent : vide les tables avant d'insérer. Refuse de tourner en production.
 *
 * Lancement : npx prisma db seed   (ou npx prisma migrate reset, qui l'enchaîne)
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// Mot de passe commun aux comptes de démo (développement uniquement).
const SEED_PASSWORD = process.env.SEED_PASSWORD || 'KruseDev2026!';

const inHours = (h) => new Date(Date.now() + h * 60 * 60 * 1000);

async function reset() {
  // Ordre inverse des dépendances.
  await prisma.$transaction([
    prisma.message.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.participation.deleteMany(),
    prisma.etape.deleteMany(),
    prisma.sortie.deleteMany(),
    prisma.localisation.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.pushToken.deleteMany(),
    prisma.utilisateur.deleteMany(),
  ]);
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed interdit en production');
  }

  await reset();

  const motDePasse = await bcrypt.hash(SEED_PASSWORD, 12);
  const now = new Date();
  const base = { motDePasse, majeurConfirmeAt: now, cguAccepteesAt: now };

  // ── Utilisateurs (personas) ─────────────────────────────
  const admin = await prisma.utilisateur.create({
    data: { ...base, prenom: 'Admin', nom: 'Kruse', email: 'admin@kruse.test', role: 'ADMIN' },
  });

  const thomas = await prisma.utilisateur.create({
    data: {
      ...base,
      prenom: 'Thomas',
      nom: 'Martin',
      email: 'thomas@kruse.test',
      styleRide: 'SPORTIF',
      moto: 'Yamaha MT-09',
      // A donné son consentement géoloc et partage sa position.
      localisation: {
        create: {
          visible: true,
          statutRider: 'PROPOSE_SORTIE',
          consentementAt: now,
          consentementVersion: '1.0',
        },
      },
    },
  });

  const sophie = await prisma.utilisateur.create({
    data: {
      ...base,
      prenom: 'Sophie',
      nom: 'Bernard',
      email: 'sophie@kruse.test',
      styleRide: 'TOURING',
      moto: 'BMW R 1250 GS',
      // Valeurs par défaut : invisible, aucun consentement.
      localisation: { create: {} },
    },
  });

  const karim = await prisma.utilisateur.create({
    data: {
      ...base,
      prenom: 'Karim',
      nom: 'Haddad',
      email: 'karim@kruse.test',
      styleRide: 'COL',
      moto: 'Triumph Tiger 900',
      localisation: { create: {} },
    },
  });

  // ── Sorties (une par horizon) ───────────────────────────
  const sortieMaintenant = await prisma.sortie.create({
    data: {
      titre: 'Boucle rapide dans la vallée de Chevreuse',
      horizon: 'MAINTENANT',
      style: 'SPORTIF',
      lieuDepart: 'Parking du Vaumurier, Saint-Lambert',
      latDepart: 48.7310271,
      lngDepart: 2.0204582,
      placesMax: 6,
      modeInscription: 'AUTOMATIQUE',
      statut: 'IMMINENTE',
      dateDepart: inHours(0.5),
      expireAt: inHours(3),
      photoSource: 'UNSPLASH',
      description: 'Départ dans 30 min, rythme soutenu, retour avant la nuit.',
      idOrganisateur: thomas.id,
    },
  });

  const sortieAujourdhui = await prisma.sortie.create({
    data: {
      titre: 'Balade tranquille en forêt de Rambouillet',
      horizon: 'AUJOURD_HUI',
      style: 'PEINARD',
      lieuDepart: 'Place de la Libération, Rambouillet',
      latDepart: 48.6437254,
      lngDepart: 1.8292413,
      placesMax: 4,
      modeInscription: 'MANUEL',
      dateDepart: inHours(5),
      description: 'Petites routes, pause café à mi-parcours.',
      idOrganisateur: sophie.id,
    },
  });

  const sortiePlanifiee = await prisma.sortie.create({
    data: {
      titre: 'Week-end cols du Vercors',
      horizon: 'PLANIFIE',
      style: 'COL',
      lieuDepart: 'Gare de Grenoble',
      latDepart: 45.1913669,
      lngDepart: 5.7144412,
      placesMax: 2,
      modeInscription: 'MANUEL',
      dateDepart: inHours(24 * 10),
      description: 'Deux jours, hébergement en gîte, niveau confirmé.',
      idOrganisateur: karim.id,
      etapes: {
        create: [
          { ordre: 1, label: 'Col de la Croix-Perrin', latitude: 45.1171, longitude: 5.5939 },
          { ordre: 2, label: 'Gorges de la Bourne', latitude: 45.0647, longitude: 5.4378 },
          { ordre: 3, label: 'Col du Rousset', latitude: 44.8436, longitude: 5.4078 },
        ],
      },
    },
  });

  // ── Participations (plusieurs statuts) ──────────────────
  await prisma.participation.createMany({
    data: [
      { idUser: sophie.id, idSortie: sortieMaintenant.id, statut: 'CONFIRME' },
      { idUser: karim.id, idSortie: sortieMaintenant.id, statut: 'ANNULE' },
      { idUser: thomas.id, idSortie: sortieAujourdhui.id, statut: 'EN_ATTENTE', ordreAttente: 1 },
      { idUser: karim.id, idSortie: sortieAujourdhui.id, statut: 'REFUSE' },
      { idUser: thomas.id, idSortie: sortiePlanifiee.id, statut: 'CONFIRME' },
      { idUser: sophie.id, idSortie: sortiePlanifiee.id, statut: 'EN_ATTENTE', ordreAttente: 1 },
    ],
  });

  // ── Messages et notifications ───────────────────────────
  await prisma.message.createMany({
    data: [
      { idSortie: sortieMaintenant.id, type: 'SYSTEME', contenu: 'Sophie a rejoint la sortie' },
      { idSortie: sortieMaintenant.id, idUser: thomas.id, contenu: 'On se retrouve au parking 👋' },
      { idSortie: sortieMaintenant.id, idUser: sophie.id, contenu: "J'arrive dans 10 min !" },
      { idSortie: sortiePlanifiee.id, idUser: karim.id, contenu: 'Pensez aux pneus, ça grimpe.' },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        idUser: sophie.id,
        type: 'INSCRIPTION_ACCEPTEE',
        contenu: 'Tu participes à « Boucle rapide dans la vallée de Chevreuse »',
        lien: `/sorties/${sortieMaintenant.id}`,
      },
      {
        idUser: karim.id,
        type: 'INSCRIPTION_REFUSEE',
        contenu: 'Ta demande pour « Balade tranquille en forêt de Rambouillet » a été refusée',
        lien: `/sorties/${sortieAujourdhui.id}`,
      },
    ],
  });

  const counts = {
    utilisateurs: await prisma.utilisateur.count(),
    sorties: await prisma.sortie.count(),
    participations: await prisma.participation.count(),
    etapes: await prisma.etape.count(),
    messages: await prisma.message.count(),
  };
  // eslint-disable-next-line no-console -- sortie du script de seed
  console.log(
    'Seed terminé :',
    counts,
    `— comptes : ${admin.email}, thomas@, sophie@, karim@kruse.test`,
  );
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console -- sortie du script de seed
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
