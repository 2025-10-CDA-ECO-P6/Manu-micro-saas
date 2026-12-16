const { execSync } = require('node:child_process');
const path = require('node:path');

// Applique toutes les migrations sur la base de test (kruse_test), créée si besoin.
// Pas de reset : chaque test crée ses propres données (emails uniques).
module.exports = async () => {
  require('../setup-env');
  execSync('npx prisma migrate deploy', {
    cwd: path.resolve(__dirname, '../..'),
    env: process.env,
    stdio: 'pipe',
  });
};
