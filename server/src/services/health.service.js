/**
 * Les services portent la logique métier et l'accès aux données (Prisma, Redis).
 * Pour l'instant, /health ne vérifie que le processus ; les vérifications
 * PostgreSQL et Redis seront ajoutées avec Prisma (KS-22).
 */
function getHealth() {
  return {
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}

module.exports = { getHealth };
