const { buildLogger } = require('../../src/config/logger');

// Vérifie la règle RGPD : les champs sensibles sont masqués dans les logs.
describe('logger (RGPD)', () => {
  it('masque mots de passe, tokens et coordonnées GPS', () => {
    const lines = [];
    const stream = { write: (line) => lines.push(JSON.parse(line)) };
    const logger = buildLogger({ level: 'info', stream });

    logger.info({
      user: { email: 'rider@kruse.test', password: 'secret123' },
      refreshToken: 'abc.def.ghi',
      position: { latitude: 48.85, longitude: 2.35 },
      sortie: { depart: { lat: 48.85, lng: 2.35 } },
    });

    const [log] = lines;
    expect(log.user.email).toBe('rider@kruse.test');
    expect(log.user.password).toBe('[REDACTED]');
    expect(log.refreshToken).toBe('[REDACTED]');
    expect(log.position).toBe('[REDACTED]');
    expect(log.sortie.depart.lat).toBe('[REDACTED]');
    expect(log.sortie.depart.lng).toBe('[REDACTED]');
  });
});
