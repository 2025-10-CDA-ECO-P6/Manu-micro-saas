/**
 * KS-46 — Suppression d'un utilisateur (droit à l'effacement, RGPD) au niveau de la base :
 *  - profil, participations, localisation, notifications et jetons supprimés en cascade
 *  - messages conservés mais anonymisés (id_user à NULL)
 *  - sorties organisées conservées mais détachées (id_organisateur à NULL)
 * Ces tests tournent sur la base de test (kruse_test), réinitialisée par tests/db/global-setup.js.
 */
const prisma = require('../../src/config/prisma');

const now = new Date();
const utilisateur = (prenom) => ({
  prenom,
  nom: 'Test',
  email: `${prenom.toLowerCase()}-${Date.now()}@kruse.test`,
  motDePasse: 'hash-factice',
  majeurConfirmeAt: now,
  cguAccepteesAt: now,
});

const sortie = (idOrganisateur, overrides = {}) => ({
  titre: 'Sortie de test',
  horizon: 'PLANIFIE',
  style: 'TOURING',
  lieuDepart: 'Lyon',
  latDepart: 45.764,
  lngDepart: 4.8357,
  placesMax: 5,
  modeInscription: 'AUTOMATIQUE',
  dateDepart: new Date(Date.now() + 86_400_000),
  idOrganisateur,
  ...overrides,
});

afterAll(() => prisma.$disconnect());

describe('Suppression d’un utilisateur (cascade RGPD)', () => {
  it('supprime ses données personnelles, anonymise ses messages et détache ses sorties', async () => {
    const supprime = await prisma.utilisateur.create({
      data: {
        ...utilisateur('Supprime'),
        localisation: {
          create: { visible: true, consentementAt: now, consentementVersion: '1.0' },
        },
        refreshTokens: { create: { tokenHash: 'a'.repeat(64), expiresAt: now } },
        resetTokens: { create: { tokenHash: 'b'.repeat(64), expiresAt: now } },
        pushTokens: { create: { expoPushToken: `ExponentPushToken[${Date.now()}]` } },
        notifications: { create: { type: 'NOUVEAU_MESSAGE', contenu: 'Nouveau message' } },
      },
    });
    const autre = await prisma.utilisateur.create({ data: utilisateur('Autre') });

    const saSortie = await prisma.sortie.create({ data: sortie(supprime.id) });
    const sortieAutre = await prisma.sortie.create({ data: sortie(autre.id) });

    await prisma.participation.createMany({
      data: [
        { idUser: autre.id, idSortie: saSortie.id, statut: 'CONFIRME' },
        { idUser: supprime.id, idSortie: sortieAutre.id, statut: 'CONFIRME' },
      ],
    });
    const sonMessage = await prisma.message.create({
      data: { idUser: supprime.id, idSortie: sortieAutre.id, contenu: 'Salut !' },
    });

    await prisma.utilisateur.delete({ where: { id: supprime.id } });

    // Données personnelles : supprimées
    const id = supprime.id;
    expect(await prisma.utilisateur.findUnique({ where: { id } })).toBeNull();
    expect(await prisma.localisation.count({ where: { idUser: id } })).toBe(0);
    expect(await prisma.participation.count({ where: { idUser: id } })).toBe(0);
    expect(await prisma.notification.count({ where: { idUser: id } })).toBe(0);
    expect(await prisma.refreshToken.count({ where: { idUser: id } })).toBe(0);
    expect(await prisma.passwordResetToken.count({ where: { idUser: id } })).toBe(0);
    expect(await prisma.pushToken.count({ where: { idUser: id } })).toBe(0);

    // Message : conservé pour le groupe, mais anonymisé
    const message = await prisma.message.findUnique({ where: { id: sonMessage.id } });
    expect(message).not.toBeNull();
    expect(message.idUser).toBeNull();
    expect(message.contenu).toBe('Salut !');

    // Sortie organisée : conservée (le service la passe en ANNULEE avant suppression), détachée
    const sortieDetachee = await prisma.sortie.findUnique({ where: { id: saSortie.id } });
    expect(sortieDetachee.idOrganisateur).toBeNull();
    // La participation de l'autre rider à cette sortie est intacte
    expect(await prisma.participation.count({ where: { idSortie: saSortie.id } })).toBe(1);
  });

  it('supprime étapes, participations et messages quand une sortie est supprimée', async () => {
    const orga = await prisma.utilisateur.create({ data: utilisateur('Orga') });
    const s = await prisma.sortie.create({
      data: {
        ...sortie(orga.id),
        etapes: { create: [{ ordre: 1, label: 'Col', latitude: 45, longitude: 5 }] },
        messages: { create: [{ type: 'SYSTEME', contenu: 'Sortie créée' }] },
      },
    });

    await prisma.sortie.delete({ where: { id: s.id } });

    expect(await prisma.etape.count({ where: { idSortie: s.id } })).toBe(0);
    expect(await prisma.message.count({ where: { idSortie: s.id } })).toBe(0);
  });
});

describe('Contraintes CHECK ajoutées dans la migration', () => {
  it.each([1, 51])('refuse places_max = %i (hors 2..50)', async (placesMax) => {
    const orga = await prisma.utilisateur.create({ data: utilisateur(`Check${placesMax}`) });

    await expect(prisma.sortie.create({ data: sortie(orga.id, { placesMax }) })).rejects.toThrow(
      /sortie_places_max_check/,
    );
  });

  it('refuse un ordre d’attente sur une participation confirmée', async () => {
    const orga = await prisma.utilisateur.create({ data: utilisateur('OrgaAttente') });
    const rider = await prisma.utilisateur.create({ data: utilisateur('RiderAttente') });
    const s = await prisma.sortie.create({ data: sortie(orga.id) });

    await expect(
      prisma.participation.create({
        data: { idUser: rider.id, idSortie: s.id, statut: 'CONFIRME', ordreAttente: 2 },
      }),
    ).rejects.toThrow(/participation_ordre_attente_check/);
  });
});
