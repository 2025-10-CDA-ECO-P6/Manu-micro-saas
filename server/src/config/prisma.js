const { PrismaClient } = require('@prisma/client');
const config = require('./index');

// Client unique pour toute l'application : seuls les services l'utilisent (architecture en couches).
const LOG_LEVELS = { development: ['warn', 'error'], test: [], production: ['error'] };

const prisma = new PrismaClient({ log: LOG_LEVELS[config.NODE_ENV] });

module.exports = prisma;
